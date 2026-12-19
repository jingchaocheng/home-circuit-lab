import { Guided, errorExample } from './Guided';
import { useEffect, useLayoutEffect, useReducer, useRef, useState, type ChangeEvent, type Dispatch } from 'react';
import { Icon } from '../icons';
import { readStorage, writeStorage } from '../storage';
import { AssignmentBrief, AssignmentWorksheet } from './AssignmentWorksheet';
import { Inspector, type CircuitProperties, type PointProperties } from './Inspector';
import { PlanEditor, toolMime, type RouteDraft } from './PlanEditor';
import { circuitColors, deviceTypes, historyReducer, makeDesign, maxCircuits, maxPoints, maxWaypoints, validateDesign, type AssignmentNotes, type Design, type DesignHistory, type DeviceType, type HistoryAction, type Layout, type Point, type Position } from './model';

const designKey = 'home-circuit-lab-design-v1';
export const assignmentKey = 'home-circuit-lab-assignment-v1';
const guidedKey = 'home-circuit-guided-v1';
const devices = Object.keys(deviceTypes) as DeviceType[];
const defaultCircuit: Partial<Record<DeviceType, string>> = { light: 'lighting', switch: 'lighting', socket: 'socket' };
type Selection = { type: 'point' | 'circuit'; id: string } | null;

function initializeHistory(assignment: boolean, guided = false): DesignHistory {
  const saved = validateDesign(readStorage(guided ? guidedKey : assignment ? assignmentKey : designKey));
  const present = saved && (!guided || saved.layout === 'sample') && (saved.layout === 'assignment') === assignment ? saved : makeDesign(assignment ? 'assignment' : 'sample');
  return { past: [], present, future: [] };
}

function newId(prefix: 'point' | 'circuit') {
  return `${prefix}-${crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`}`;
}

export function Designer({ hidden, assignment, guided }: { hidden: boolean; assignment: boolean; guided: boolean }) {
  const [freeHistory, dispatchFree] = useReducer(historyReducer, false, initializeHistory);
  const [assignmentHistory, dispatchAssignment] = useReducer(historyReducer, true, initializeHistory);
  const [guideHistory, dispatchGuide] = useReducer(historyReducer, false, () => initializeHistory(false, true));
  return <DesignerWorkspace guided={guided} key={guided ? 'guided' : assignment ? 'assignment' : 'free'} hidden={hidden} assignment={assignment}
    history={guided ? guideHistory : assignment ? assignmentHistory : freeHistory} dispatch={guided ? dispatchGuide : assignment ? dispatchAssignment : dispatchFree} />;
}

function DesignerWorkspace({ hidden, assignment, guided, history: { past, present: design, future }, dispatch }: { hidden: boolean; assignment: boolean; guided: boolean; history: DesignHistory; dispatch: Dispatch<HistoryAction> }) {
  const [selection, setSelection] = useState<Selection>(null);
  const [tool, setTool] = useState<DeviceType | null>(null);
  const [routeDraft, setRouteDraft] = useState<RouteDraft | null>(null);
  const [showRoutes, setShowRoutes] = useState(true);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState<boolean | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const selectedPoint = selection?.type === 'point' ? design.points.find(point => point.id === selection.id) : undefined;
  const selectedCircuit = selection?.type === 'circuit' ? design.circuits.find(circuit => circuit.id === selection.id) : undefined;

  useEffect(() => { setSaved(writeStorage(guided ? guidedKey : assignment ? assignmentKey : designKey, design)); }, [guided, assignment, design]);

  useLayoutEffect(() => {
    const selector = pendingFocus.current;
    if (!selector) return;
    const target = document.querySelector<HTMLElement>(selector);
    target?.focus({ preventScroll: true });
    if (target instanceof HTMLInputElement && target.type === 'text') target.select();
    pendingFocus.current = null;
  });

  function commit(next: Design, feedback: string) {
    setRouteDraft(null);
    dispatch({ type: 'replace', design: next });
    setMessage(feedback);
  }

  function switchLayout(layout: Layout) {
    setTool(null);
    setSelection(null);
    commit(makeDesign(layout), '已载入模板，可以撤销。');
  }

  function changeHistory(direction: 'undo' | 'redo') {
    dispatch({ type: direction });
    setMessage(direction === 'undo' ? '已撤销上一步。' : '已重做上一步。');
  }

  function select(type: 'point' | 'circuit', id: string) {
    setTool(null);
    setRouteDraft(null);
    setSelection(type === 'circuit' && selectedCircuit?.id === id ? null : { type, id });
  }

  function chooseTool(type: DeviceType) {
    setRouteDraft(null);
    if (selectedPoint) setSelection(null);
    const next = type === tool ? null : type;
    setTool(next);
    setMessage(next ? `点击画布放置${deviceTypes[next].name}。` : '已退出放置。');
  }

  function cancelTool() {
    paletteRef.current?.querySelector<HTMLElement>(`[data-tool="${tool}"]`)?.focus();
    setTool(null);
    setMessage('已退出放置。');
  }

  function place(type: DeviceType, position: Position) {
    if (design.points.length >= maxPoints) { setMessage(`每个方案最多 ${maxPoints} 个点位。`); return; }
    if (type === 'panel' && design.points.some(point => point.type === 'panel')) { setMessage('此方案已有配电箱。可在画布上拖动它。'); return; }
    const info = deviceTypes[type];
    const circuit = type === 'panel' || guided ? '' : selectedCircuit?.id ?? design.circuits.find(item => item.id === defaultCircuit[type])?.id ?? '';
    const point: Point = { id: newId('point'), type, name: info.name, ...position, circuit, watts: info.watts };
    setTool(null);
    setSelection({ type: 'point', id: point.id });
    pendingFocus.current = `[data-point="${point.id}"]`;
    commit({ ...design, points: [...design.points, point] }, `已放置${info.name}。`);
  }

  function movePoint(id: string, position: Position) {
    setTool(null);
    setSelection({ type: 'point', id });
    pendingFocus.current = `[data-point="${id}"]`;
    commit({ ...design, points: design.points.map(point => point.id === id ? { ...point, ...position } : point) }, '已移动点位。');
  }

  function deletePoint(id: string) {
    setSelection(null);
    pendingFocus.current = '#design-stage';
    commit({ ...design, points: design.points.filter(point => point.id !== id).map(point => point.controls?.includes(id) ? { ...point, controls: point.controls.filter(target => target !== id) } : point) }, '已删除点位，可以撤销。');
  }

  function addCircuit() {
    if (design.circuits.length >= maxCircuits) return;
    const id = newId('circuit');
    let number = 1;
    while (design.circuits.some(item => item.name === `回路 ${number}`)) number++;
    const usedColors = new Set(design.circuits.map(item => item.color));
    const firstUnused = circuitColors.findIndex((_, index) => !usedColors.has(index));
    const color = firstUnused >= 0 ? firstUnused : design.circuits.length % circuitColors.length;
    setTool(null);
    setSelection({ type: 'circuit', id });
    pendingFocus.current = '#circuit-form input[name="name"]';
    commit({ ...design, circuits: [...design.circuits, { id, name: `回路 ${number}`, color }] }, '已新增回路。选中点位后可将它分到该回路。');
  }

  function savePoint(id: string, properties: PointProperties) {
    pendingFocus.current = '#point-form [type="submit"]';
    commit({ ...design, points: design.points.map(item => item.id === id ? { ...item, ...properties } : item) }, '已更新点位属性。');
  }

  function saveCircuit(id: string, properties: CircuitProperties) {
    pendingFocus.current = '#circuit-form [type="submit"]';
    commit({ ...design, circuits: design.circuits.map(item => item.id === id ? { ...item, ...properties } : item) }, '已更新回路属性。');
  }

  function saveNotes(notes: AssignmentNotes) {
    if (design.assignmentNotes?.reason === notes.reason && design.assignmentNotes?.toVerify === notes.toVerify) return;
    dispatch({ type: 'replace', design: { ...design, assignmentNotes: notes } });
  }

  function deleteCircuit(id: string) {
    setSelection(null);
    pendingFocus.current = '#add-circuit';
    const circuits = design.circuits.filter(item => item.id !== id);
    const points = design.points.map(item => item.circuit === id ? { ...item, circuit: '' } : item);
    commit({ ...design, circuits, points }, '已删除回路，相关点位改为未分配。可以撤销。');
  }

  function editRoute() {
    if (!selectedPoint) return;
    setRouteDraft({ id: selectedPoint.id, waypoints: [...(selectedPoint.waypoints ?? [])] });
    stageRef.current?.focus({ preventScroll: true });
    setMessage('沿途点击画布，添加自定义线路途经点。');
  }

  function addWaypoint(position: Position) {
    if (!routeDraft) return;
    const count = routeDraft.waypoints.length;
    if (count >= maxWaypoints) { setMessage(`一条连线最多 ${maxWaypoints} 个途经点。`); return; }
    const last = routeDraft.waypoints.at(-1);
    if (last?.x === position.x && last.y === position.y) return;
    setRouteDraft({ ...routeDraft, waypoints: [...routeDraft.waypoints, position] });
    setMessage(`已添加第 ${count + 1} 个途经点。`);
  }

  function removeWaypoint() {
    if (!routeDraft?.waypoints.length) return;
    setRouteDraft({ ...routeDraft, waypoints: routeDraft.waypoints.slice(0, -1) });
    stageRef.current?.focus({ preventScroll: true });
    setMessage('已移除最后一个途经点。');
  }

  function finishRoute(reset = false) {
    if (!selectedPoint) return;
    const waypoints = reset ? [] : routeDraft?.waypoints ?? [];
    const points = design.points.map(item => item.id === selectedPoint.id ? { ...item, waypoints } : item);
    pendingFocus.current = '#edit-route';
    commit({ ...design, points }, waypoints.length ? '已保存自定义线路走向。' : '已恢复自动线路走向。');
  }

  function cancelRoute() {
    pendingFocus.current = '#edit-route';
    setRouteDraft(null);
    setMessage('已退出线路走向编辑。');
  }

  function exportDesign() {
    const blob = new Blob([`${JSON.stringify(design, null, 2)}\n`], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = assignment ? '一室一厅独立作业.json' : '家庭线路方案.json';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('已请求浏览器下载家庭线路方案。');
  }

  async function importDesign(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (file.size > 300000) { setMessage('文件过大，请选择本设计器导出的 JSON 方案。'); return; }
    try {
      const incoming = validateDesign(JSON.parse(await file.text()));
      if (!incoming) { setMessage('方案格式无效，请选择本设计器导出的 JSON 文件。'); return; }
      if ((incoming.layout === 'assignment') !== assignment) {
        setMessage(assignment ? '这是普通线路方案，请到「自由设计」导入。' : '这是一室一厅独立作业，请到「独立作业」导入。');
        return;
      }
      setSelection(null);
      setTool(null);
      commit(incoming, '已导入方案，可以撤销。');
    } catch {
      setMessage('无法读取该文件，请检查 JSON 格式。');
    }
  }

  return <div className="shell designer-view" hidden={hidden} onKeyDown={event => {
    if (event.key !== 'Escape') return;
    if (routeDraft) cancelRoute();
    else if (tool) cancelTool();
  }}>
    <div className="designer-heading"><div><h1>{guided ? '两室一厅带练' : assignment ? '一室一厅独立作业' : '家庭线路设计器'}</h1><p>{guided ? '练习单独保存，不影响自由设计与独立作业。' : assignment ? '根据住户的需求，在新户型上画一份沟通草稿。' : '在户型图上布置点位、划分回路。'}</p></div>
      <div hidden={guided} className="designer-actions"><button type="button" className="button light" onClick={() => importRef.current?.click()}><Icon name="upload" />导入</button><button type="button" className="button dark" onClick={exportDesign}><Icon name="download" />导出方案</button><input ref={importRef} type="file" accept=".json,application/json" hidden onChange={importDesign} /></div>
    </div>
    <nav className="designer-modes" aria-label="设计器模式"><a className="button light" href="#designer" aria-current={assignment || guided ? undefined : 'page'}>自由设计</a><a className="button light" href="#guided" aria-current={guided ? 'page' : undefined}>主卧带练</a><a className="button light" href="#assignment" aria-current={assignment ? 'page' : undefined}>独立作业</a>{(assignment || guided) && <a className="text-link" href="#lesson-practice">返回第 10 课</a>}</nav>
    {assignment && <AssignmentBrief />}
    {guided && <Guided design={design} loadExample={() => { setTool(null); setSelection(null); commit(errorExample(), "已载入错图，可以撤销。"); }} />}
    <div className="workbench"><div className="design-toolbar">
      <div className="toolbar-group">{guided ? <strong>两室一厅</strong> : assignment ? <strong>一室一厅</strong> : <><label htmlFor="layout-picker">画布</label><select id="layout-picker" value={design.layout} onChange={event => switchLayout(event.currentTarget.value === 'blank' ? 'blank' : 'sample')}><option value="sample">两室一厅 · 示例</option><option value="blank">空白画布</option></select></>}<button type="button" className="icon-button" title="重载当前模板" aria-label="重载当前模板" onClick={() => switchLayout(design.layout)}><Icon name="reset" /></button></div>
      <div className="toolbar-group"><button type="button" className="icon-button" title="撤销" aria-label="撤销" disabled={Boolean(routeDraft) || !past.length} onClick={() => changeHistory('undo')}><Icon name="undo" /></button><button type="button" className="icon-button" title="重做" aria-label="重做" disabled={Boolean(routeDraft) || !future.length} onClick={() => changeHistory('redo')}><Icon name="redo" /></button><label className="check-label"><input type="checkbox" checked={showRoutes} disabled={Boolean(routeDraft)} onChange={event => setShowRoutes(event.currentTarget.checked)} />显示连线</label></div>
      <span className="save-status" role="status">{saved === null ? '' : saved ? '已自动保存到此浏览器' : '本地保存不可用，本次修改仅在当前页面保留'}</span>
    </div>
    <div className="designer-grid">
      <aside className="design-card palette"><h2>添加点位</h2><p>拖入画布，或选中后点击落点。</p><div ref={paletteRef} className="device-tools">{devices.map(type => {
        const item = deviceTypes[type];
        return <button type="button" className="tool-button" data-tool={type} key={type} draggable aria-pressed={tool === type} onClick={() => chooseTool(type)} onDragStart={event => { event.dataTransfer.setData(toolMime, type); event.dataTransfer.effectAllowed = 'copy'; }}><Icon name={item.icon} />{item.name}</button>;
      })}</div>{tool && <button type="button" className="button light cancel-tool" onClick={cancelTool}>退出放置</button>}</aside>
      <PlanEditor design={design} tool={tool} routeDraft={routeDraft} selectedPoint={selectedPoint?.id ?? ''} selectedCircuit={selectedCircuit?.id ?? ''} showRoutes={showRoutes} stageRef={stageRef}
        onSelect={id => select('point', id)} onPlace={place} onMove={movePoint} onDelete={deletePoint} onWaypoint={addWaypoint} onCursor={cursor => setRouteDraft(previous => previous ? { ...previous, cursor } : null)} />
      <Inspector design={design} point={selectedPoint} circuit={selectedCircuit} routeDraft={routeDraft} onMessage={setMessage} onAddCircuit={addCircuit} onSelectCircuit={id => select('circuit', id)}
        onSavePoint={savePoint} onSaveCircuit={saveCircuit} onDeletePoint={deletePoint} onDeleteCircuit={deleteCircuit}
        onEditRoute={editRoute} onFinishRoute={finishRoute} onCancelRoute={cancelRoute} onRemoveWaypoint={removeWaypoint} />
    </div>
    </div>
    <div className="design-bottom"><div id="design-feedback" className="design-feedback" aria-live="polite">{message}</div><p><Icon name="info" />连线用于表达回路归属和设想的走向，功率为设定值之和。实际布线和保护配置由专业人员核验。</p></div>
    {assignment && <AssignmentWorksheet design={design} saveNotes={saveNotes} />}
  </div>;
}
