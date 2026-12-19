import type { CSSProperties, FormEvent } from 'react';
import { Icon } from '../icons';
import { circuitColors, deviceTypes, formatPower, maxCircuits, type Circuit, type Design, type Point } from './model';
import type { RouteDraft } from './PlanEditor';

export type PointProperties = Pick<Point, 'name' | 'circuit' | 'watts' | 'controls'>;
export type CircuitProperties = Pick<Circuit, 'name' | 'color'>;

type Props = {
  design: Design;
  point?: Point;
  circuit?: Circuit;
  routeDraft: RouteDraft | null;
  onMessage: (message: string) => void;
  onAddCircuit: () => void;
  onSelectCircuit: (id: string) => void;
  onSavePoint: (id: string, properties: PointProperties) => void;
  onSaveCircuit: (id: string, properties: CircuitProperties) => void;
  onDeletePoint: (id: string) => void;
  onDeleteCircuit: (id: string) => void;
  onEditRoute: () => void;
  onFinishRoute: (reset?: boolean) => void;
  onCancelRoute: () => void;
  onRemoveWaypoint: () => void;
};

const colorNames = ['琥珀黄', '薄荷绿', '蓝紫色', '珊瑚粉', '天蓝色', '黄绿色'];

function readProperties(event: FormEvent<HTMLFormElement>, onMessage: Props['onMessage']) {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = new FormData(form);
  const name = String(fields.get('name') ?? '').trim();
  if (name) return { fields, name };
  form.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
  onMessage('请输入有效的名称。');
  return null;
}

function SaveActions({ label, onDelete }: { label: string; onDelete: () => void }) {
  return <div className="form-actions"><button className="small-button filled" type="submit">保存修改</button><button className="icon-button danger" type="button" aria-label={label} title={label} onClick={onDelete}><Icon name="trash" /></button></div>;
}

export function Inspector({ design, point, circuit, routeDraft, onMessage, onAddCircuit, onSelectCircuit, onSavePoint, onSaveCircuit, onDeletePoint, onDeleteCircuit, onEditRoute, onFinishRoute, onCancelRoute, onRemoveWaypoint }: Props) {
  const hasPanel = design.points.some(item => item.type === 'panel');
  const unassigned = design.points.filter(item => item.type !== 'panel' && !item.circuit).length;
  const assignedPower = design.points.reduce((sum, item) => sum + item.watts, 0);
  return <aside className="design-card inspector">
    <div className="inspector-head"><h2>回路</h2><button type="button" className="small-button" id="add-circuit" disabled={design.circuits.length >= maxCircuits} onClick={onAddCircuit}><Icon name="plus" />新增</button></div>
    <div id="circuit-list" className="circuit-list">{design.circuits.length > 0 ? design.circuits.map(item => {
      const assigned = design.points.filter(target => target.circuit === item.id);
      return <button type="button" className="circuit-row" key={item.id} aria-pressed={item.id === circuit?.id} onClick={() => onSelectCircuit(item.id)}>
        <i style={{ '--circuit-color': circuitColors[item.color] } as CSSProperties} /><span><strong>{item.name}</strong><small>{assigned.length} 个点位 · {formatPower(assigned.reduce((sum, target) => sum + target.watts, 0))}</small></span>
      </button>;
    }) : <p className="empty-circuits">新增回路后，可把点位分配给它。</p>}</div>
    <div className="inspector-detail" id="selection-detail">
      {routeDraft ? <>
        <h3>编辑线路走向</h3><p className="property-note">从配电箱出发，按顺序点选途经的位置。每段先横后竖。也可以用方向键移动光标，回车添加。</p>
        <p className="property-note" id="waypoint-count">{routeDraft.waypoints.length} 个途经点</p>
        <div className="route-actions"><button type="button" className="small-button filled" onClick={() => onFinishRoute()}>完成走向</button><button type="button" className="small-button" disabled={!routeDraft.waypoints.length} onClick={onRemoveWaypoint}>移除末点</button><button type="button" className="small-button" onClick={onCancelRoute}>取消</button></div>
      </> : point ? <>
        <h3>{deviceTypes[point.type].name}属性</h3>
        <form key={JSON.stringify([point.id, point.name, point.circuit, point.watts, point.controls])} id="point-form" onSubmit={event => {
          const props = readProperties(event, onMessage);
          if (!props) return;
          onSavePoint(point.id, { name: props.name, circuit: String(props.fields.get('circuit') ?? ''), watts: Number(props.fields.get('watts') ?? 0), controls: point.type === 'switch' ? props.fields.getAll('controls').map(String) : undefined });
        }}>
          <label className="control-field">名称<input name="name" maxLength={32} defaultValue={point.name} required /></label>
          {point.type === 'panel' ? <p className="property-note">各回路线条从这里出发。</p> : <>
            <label className="control-field">所属回路<select name="circuit" defaultValue={point.circuit}><option value="">未分配</option>{design.circuits.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label className="control-field">设定功率（W）<input name="watts" type="number" min="0" max="100000" step="any" defaultValue={point.watts} required /></label>
            {point.type === 'switch' && <fieldset className="control-targets"><legend>这个开关控制哪些灯？</legend>
              {!design.points.some(item => item.type === 'light') && <p>先放置灯具，再选控制目标。</p>}
              {design.points.filter(item => item.type === 'light').map((item,i) => <label key={item.id} className="check-label">
                <input type="checkbox" name="controls" value={item.id} defaultChecked={point.controls?.includes(item.id)} />{i+1} · {item.name}
              </label>)}
              <p className="property-note">先给灯起不同名称。选中开关时，虚线表示控制关系，不代表布线路径。</p>
            </fieldset>}
            {point.type === 'light' && <p className="property-note">控制它的开关 · {design.points.filter(item => item.controls?.includes(point.id)).map(item => item.name).join('、') || '尚未标注'}</p>}
          </>}
          <SaveActions label="删除点位" onDelete={() => onDeletePoint(point.id)} />
        </form>
        {hasPanel && point.circuit && <div className="route-actions"><button type="button" className="small-button" id="edit-route" onClick={onEditRoute}>编辑走向</button>{point.waypoints?.length ? <button type="button" className="small-button" onClick={() => onFinishRoute(true)}>恢复自动走向</button> : null}</div>}
      </> : circuit ? <>
        <h3>回路属性</h3>
        <form key={JSON.stringify([circuit.id, circuit.name, circuit.color])} id="circuit-form" onSubmit={event => {
          const props = readProperties(event, onMessage);
          if (props) onSaveCircuit(circuit.id, { name: props.name, color: Number(props.fields.get('color')) });
        }}>
          <label className="control-field">名称<input name="name" maxLength={32} defaultValue={circuit.name} required /></label>
          <label className="control-field">标记颜色<select name="color" defaultValue={circuit.color}>{colorNames.map((name, i) => <option key={name} value={i}>{name}</option>)}</select></label>
          <SaveActions label="删除回路" onDelete={() => onDeleteCircuit(circuit.id)} />
        </form>
      </> : <>
        <h3>方案概览</h3><dl className="overview-list"><div><dt>设定功率合计</dt><dd>{formatPower(assignedPower)}</dd></div><div><dt>未分配点位</dt><dd>{unassigned} 个</dd></div></dl>
        <p className="property-note">{hasPanel ? '选中点位，可编辑它的功率和所属回路。' : '添加配电箱后，已分配点位会显示回路线条。'}</p>
      </>}
    </div>
  </aside>;
}
