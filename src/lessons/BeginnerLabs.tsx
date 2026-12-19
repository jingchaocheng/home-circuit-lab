import { useLayoutEffect, useRef, useState } from 'react';
import { courseHome } from './HomeCase';
import { makeDesign } from '../designer/model';
import { pathLine, renderPlan } from '../designer/plan';

const diagramWidth = 640;
const diagramHeight = 248;

function diagramText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = '#e2ebf5') {
  ctx.fillStyle = color;
  ctx.font = '600 20px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
}

const loopExamples = {
  lamp: { label: '电池小灯', source: '电池 · 直流', load: '小灯', on: '灯亮', off: '灯灭' },
  motor: { label: '电池小电机', source: '电池 · 直流', load: '电机', on: '电机转动', off: '电机停转' },
  home: { label: '家里的灯', source: '家庭 · 交流', load: '主卧灯', on: '灯亮', off: '灯灭' },
} as const;

export function LoopExperiment() {
  const [example, setExample] = useState<keyof typeof loopExamples>('lamp');
  const [closed, setClosed] = useState(false);
  const [broken, setBroken] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const working = closed && !broken;
  const circuit = loopExamples[example];
  const reason = working ? '回路闭合' : !closed && broken ? '开关和回程都有缺口' : !closed ? '开关处断开' : '回程导线断开';
  const state = `${working ? circuit.on : circuit.off}，${reason}`;

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, diagramWidth, diagramHeight);
    ctx.strokeStyle = working ? '#ffcf75' : '#8aa9bf';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    pathLine(ctx, [[112, 105], [112, 58], [240, 58]]);
    pathLine(ctx, [[291, 58], [526, 58], [526, 99]]);
    pathLine(ctx, [[526, 147], [526, 186], [broken ? 337 : 112, 186], [broken ? 337 : 112, broken ? 186 : 146]]);
    if (broken) pathLine(ctx, [[312, 186], [112, 186], [112, 146]]);
    pathLine(ctx, [[240, 58], [closed ? 291 : 287, closed ? 58 : 28]]);
    for (const x of [240, 291]) {
      ctx.beginPath(); ctx.arc(x, 58, 4, 0, 2 * Math.PI); ctx.stroke();
    }
    if (example === 'home') {
      ctx.beginPath();
      ctx.arc(112, 125.5, 20.5, 0, 2 * Math.PI);
      ctx.stroke();
      diagramText(ctx, '~', 112, 132);
    } else {
      pathLine(ctx, [[89, 105], [135, 105]]);
      pathLine(ctx, [[98, 146], [126, 146]]);
      diagramText(ctx, '+', 152, 112);
      diagramText(ctx, '−', 152, 152);
    }
    ctx.beginPath();
    ctx.arc(526, 123, 24, 0, 2 * Math.PI);
    if (working) { ctx.fillStyle = '#ffcf7540'; ctx.fill(); }
    ctx.stroke();
    if (example === 'motor') {
      diagramText(ctx, 'M', 526, 130, working ? '#ffdb87' : '#e2ebf5');
    } else {
      pathLine(ctx, [[510, 107], [542, 139]]);
      pathLine(ctx, [[542, 107], [510, 139]]);
    }
    diagramText(ctx, circuit.source, 111, 224);
    diagramText(ctx, '开关', 265, 99);
    diagramText(ctx, circuit.load, 585, 128, working ? '#ffdb87' : '#e2ebf5');
    diagramText(ctx, broken ? '回程断点' : '回程导线', 324, 224, broken ? '#feb2a0' : '#c6daea');
  }, [closed, broken, working, circuit, example]);

  return <>
    <div className="lab-controls loop-examples" role="group" aria-label="比较三种回路">{(Object.keys(loopExamples) as (keyof typeof loopExamples)[]).map(id => <button type="button" className="button light" key={id} aria-pressed={example === id} onClick={() => setExample(id)}>{loopExamples[id].label}</button>)}</div>
    <canvas className="teaching-diagram" ref={canvas} width={diagramWidth} height={diagramHeight} role="img" aria-label={`${circuit.label}的简化回路。${state}`} />
    <div className="lab-controls"><button type="button" className="button dark" onClick={() => setClosed(!closed)}>{closed ? '断开开关' : '合上开关'}</button>
      <label className="check-label"><input type="checkbox" checked={broken} onChange={event => setBroken(event.currentTarget.checked)} />模拟回程断开</label></div>
    <p className="lab-reading" aria-live="polite">{state}</p>
  </>;
}

export function QuantityExperiment() {
  const [power, setPower] = useState(10);
  const [minutes, setMinutes] = useState('60');
  const [factor, setFactor] = useState(1);
  const validTime = minutes !== '' && Number(minutes) >= 0 && Number(minutes) <= 1440;
  const hours = Number(minutes) / 60;
  const energyWh = power * hours;
  const amps = power / (220 * factor);
  const readings = [['供电电压', '220 V'], ['工作电流（估算）', `${amps.toFixed(3)} A`], ['有功功率', `${power} W`], ['这段时间的用电量', validTime ? `${(energyWh / 1000).toFixed(3)} kWh` : '请输入 0–1440 分钟']];

  function applyExample(watts: number, duration: string) {
    setPower(watts);
    setMinutes(duration);
    setFactor(1);
  }

  return <>
    <div className="lab-controls" role="group" aria-label="加载用电例子"><button type="button" className="button light" onClick={() => applyExample(10, '600')}>灯开 10 小时</button><button type="button" className="button light" onClick={() => applyExample(1000, '6')}>电热器开 6 分钟</button></div>
    <div className="lab-controls electrical-controls">
      <label className="control-field">用电器<select value={power} onChange={event => setPower(Number(event.currentTarget.value))}>{courseHome.points.filter(point => point.id === 'light-3' || point.id === 'appliance-1').map(point => <option key={point.id} value={point.watts}>{point.watts} W {point.name}（案例）</option>)}<option value={10}>10 W 灯</option><option value={1000}>1000 W 电热器</option><option value={1800}>1800 W 电水壶</option></select></label>
      <label className="control-field">运行时间（分钟）<input type="number" min="0" max="1440" step="1" value={minutes} onChange={event => setMinutes(event.currentTarget.value)} /></label>
      <label className="control-field">功率因数（假设）<select value={factor} onChange={event => setFactor(Number(event.currentTarget.value))}><option value={1}>1.0 · 简化模型</option><option value={0.8}>0.8 · 比较电流</option></select></label>
    </div>
    <div className="experiment-results" aria-live="polite">{readings.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
    <div className="experiment-detail calculation-detail" aria-live="polite">
      <h3>把读数代进去</h3>
      {validTime && <p>{power} W × {Number(hours.toFixed(3))} 小时 ≈ {Number(energyWh.toFixed(2))} Wh，也就是 {(energyWh / 1000).toFixed(3)} 度电。</p>}
      <p>{power} W ÷ (220 V × {factor.toFixed(1)}) ≈ {amps.toFixed(3)} A。同功率、同电压下，调低功率因数，模型里的电流会增大。</p>
    </div>
  </>;
}

const roles = {
  L: { name: '相线', color: '#ffc77f', text: 'L 接入负载的一端，是正常工作路径的一部分。' },
  N: { name: '中性线', color: '#8bd0ff', text: 'N 接到负载的另一端，正常工作时同样可以有电流。' },
  PE: { name: '保护导体', color: '#82e3b3', text: 'PE 连到需要保护接地的金属外壳，在此模型中正常时不承载工作电流。' },
};

export function ConductorExperiment() {
  const [role, setRole] = useState<keyof typeof roles>('L');
  const [fault, setFault] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, diagramWidth, diagramHeight);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#7594ad';
    ctx.strokeRect(40, 34, 132, 181);
    ctx.strokeRect(429, 34, 168, 181);
    diagramText(ctx, '供电侧', 105, 132);
    diagramText(ctx, '金属外壳', 514, 65);
    diagramText(ctx, '负载', 515, 119);
    ctx.strokeRect(478, 128, 72, 25);
    const lines = { L: [[172, 76], [337, 76], [337, 141], [478, 141]], N: [[172, 127], [283, 127], [283, 177], [568, 177], [568, 141], [550, 141]], PE: [[172, 196], [429, 196]] } as const;
    for (const id of ['L', 'N', 'PE'] as const) {
      ctx.strokeStyle = roles[id].color;
      ctx.globalAlpha = id === role ? 1 : 0.5;
      ctx.lineWidth = id === role ? 5 : 3;
      ctx.setLineDash(id === 'PE' && !fault ? [9, 7] : []);
      pathLine(ctx, lines[id].map(([x, y]) => [x, y]));
      diagramText(ctx, id, 199, lines[id][0][1] - 10, roles[id].color);
    }
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    if (fault) {
      ctx.strokeStyle = '#ffad9b';
      ctx.lineWidth = 4;
      pathLine(ctx, [[387, 141], [399, 151], [389, 162], [412, 166], [429, 181]]);
      diagramText(ctx, '绝缘故障', 367, 221, '#ffad9b');
    }
  }, [role, fault]);

  return <>
    <canvas className="teaching-diagram" ref={canvas} width={diagramWidth} height={diagramHeight} role="img" aria-label={`单相家电路径示意。高亮${roles[role].name}${fault ? '，显示相线与外壳间的故障路径' : ''}`} />
    <div className="lab-controls" role="group" aria-label="选择导体">{(['L', 'N', 'PE'] as const).map(id => <button key={id} type="button" className="button light" aria-pressed={role === id} onClick={() => setRole(id)}>{id} {roles[id].name}</button>)}
      <label className="check-label"><input type="checkbox" checked={fault} onChange={event => setFault(event.currentTarget.checked)} />外壳故障示意</label></div>
    <p className="lab-reading" aria-live="polite">{roles[role].text}{fault && ' 绝缘故障使相线与外壳之间出现额外路径。图中未模拟保护装置动作过程。'}</p>
  </>;
}

const sample = makeDesign('sample');

export function CircuitWalkthrough() {
  const [id, setId] = useState('lighting');
  const map = useRef<HTMLCanvasElement>(null);
  const points = sample.points.filter(point => point.circuit === id);
  useLayoutEffect(() => {
    if (!map.current) return;
    const visible = sample.points.filter(point => point.type === 'panel' || point.circuit === id);
    renderPlan(map.current, { ...sample, points: visible, selectedCircuit: id, hero: true });
  }, [id]);

  return <>
    <div className="lab-controls" role="group" aria-label="选择示例回路">{sample.circuits.map(circuit => <button type="button" className="button light" key={circuit.id} aria-pressed={circuit.id === id} onClick={() => setId(circuit.id)}>{circuit.name}</button>)}</div>
    <canvas className="teaching-diagram walkthrough-plan" ref={map} width={800} height={480} role="img" aria-label={`入户配电箱连接到${points.map(point => point.name).join('、')}`} />
    <p className="lab-reading" aria-live="polite">从入户配电箱追到 {points.map(point => point.name).join('、')}。共 {points.length} 个点位。</p>
  </>;
}
