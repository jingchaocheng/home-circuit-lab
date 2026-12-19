import { useLayoutEffect, useRef, useState } from 'react';
import { pathLine } from '../designer/plan';

const width = 640;
const height = 242;
const resistances = [150, 300, 600, 1200];

function drawCircuit(canvas: HTMLCanvasElement, closed: boolean, parallel: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  const active = '#ffd288';
  const idle = '#a5bed0';
  ctx.strokeStyle = closed ? active : idle;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  pathLine(ctx, [[95, 103], [95, 57], [189, 57]]);
  pathLine(ctx, [[76, 103], [114, 103]]);
  pathLine(ctx, [[83, 137], [107, 137]]);
  pathLine(ctx, [[189, 57], [closed ? 242 : 235, closed ? 57 : 31]]);
  ctx.strokeStyle = closed ? active : idle;
  const right = parallel ? 525 : 361;
  pathLine(ctx, [[242, 57], [right, 57]]);
  pathLine(ctx, [[95, 137], [95, 187], [right, 187]]);

  for (const branch of parallel ? [{ x: 361, name: 'A' }, { x: 525, name: 'B' }] : [{ x: 361, name: 'A' }]) {
    const { x, name } = branch;
    pathLine(ctx, [[x, 57], [x, 96]]);
    ctx.strokeRect(x - 15, 96, 30, 49);
    pathLine(ctx, [[x, 145], [x, 187]]);
    ctx.fillStyle = closed ? active : idle;
    ctx.font = '600 18px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`负载 ${name}`, x + 25, 126);
    if (parallel && name === 'A') { ctx.beginPath(); ctx.arc(x, 57, 4, 0, 2 * Math.PI); ctx.fill(); ctx.beginPath(); ctx.arc(x, 187, 4, 0, 2 * Math.PI); ctx.fill(); }
  }

  for (const x of [189, 242]) {
    ctx.fillStyle = '#193549'; ctx.strokeStyle = closed ? active : idle;
    ctx.beginPath(); ctx.arc(x, 57, 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  }
  ctx.font = '600 18px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e0edf7';
  ctx.fillText('电源', 95, 221);
  ctx.fillText(closed ? '开关闭合' : '开关断开', 213, 91);
  ctx.fillStyle = active;
  ctx.fillText('+', 129, 110);
  ctx.fillText('−', 129, 143);
}

const currentLabel = (amps: number) => `${Number((amps * 1000).toFixed(2))} mA`;

export function VoltageCurrentExperiment() {
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(300);
  const [closed, setClosed] = useState(false);
  const [parallel, setParallel] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const loadVoltage = closed ? voltage : 0;
  const branchA = loadVoltage / resistance;
  const branchB = parallel ? loadVoltage / 600 : 0;

  useLayoutEffect(() => {
    if (canvas.current) drawCircuit(canvas.current, closed, parallel);
  }, [closed, parallel]);

  return <>
    <canvas ref={canvas} className="teaching-diagram" width={width} height={height} role="img" aria-label={`直流实验回路。开关${closed ? '闭合' : '断开'}，${parallel ? '两条支路并联' : '只接入负载 A'}`} />
    <div className="lab-controls electrical-controls">
      <label className="control-field">电源电压<select value={voltage} onChange={event => setVoltage(Number(event.currentTarget.value))}>{[3, 6, 9, 12].map(value => <option key={value} value={value}>{value} V</option>)}</select></label>
      <label className="control-field">负载 A 的电阻<select value={resistance} onChange={event => setResistance(Number(event.currentTarget.value))}>{resistances.map(value => <option key={value} value={value}>{value} Ω</option>)}</select></label>
    </div>
    <div className="lab-controls">
      <button type="button" className="button dark" onClick={() => setClosed(!closed)}>{closed ? '断开实验开关' : '合上实验开关'}</button>
      <label className="check-label"><input type="checkbox" checked={parallel} onChange={event => setParallel(event.currentTarget.checked)} />并联负载 B（600 Ω）</label>
    </div>
    <dl className="experiment-results electrical-readings" aria-live="polite">
      <div><dt>电源两端</dt><dd>{voltage} V</dd></div>
      <div><dt>开关两端</dt><dd>{closed ? 0 : voltage} V</dd></div>
      <div><dt>负载 A 两端</dt><dd>{loadVoltage} V</dd></div>
      <div><dt>A 支路电流</dt><dd>{currentLabel(branchA)}</dd></div>
      {parallel && <div><dt>B 支路电流</dt><dd>{currentLabel(branchB)}</dd></div>}
      <div><dt>电源总电流</dt><dd>{currentLabel(branchA + branchB)}</dd></div>
    </dl>
    <p className="lab-reading">{!closed ? `电源仍有 ${voltage} V。开关处有缺口，负载电流是 0 mA。` : parallel ? `两条支路都跨在 ${voltage} V 两端。电源总电流等于两条支路电流之和。` : '现在回路闭合。只改变电压或电阻中的一个，观察 A 支路电流。'}</p>
  </>;
}
