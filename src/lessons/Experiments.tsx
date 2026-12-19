import { useState } from 'react';
import { WireDiagram, wireMaterials } from './WireDiagram';

export function WireExperiment({ gauge = false }: { gauge?: boolean }) {
  const [material, setMaterial] = useState<keyof typeof wireMaterials>('copper');
  const [stranded, setStranded] = useState(false);
  const [area, setArea] = useState(2.5);
  const [length, setLength] = useState(20);
  const [current, setCurrent] = useState(10);
  const { name, rho } = wireMaterials[material];
  const resistance = rho * length * (gauge ? 2 : 1) / area;
  const stats = gauge
    ? [['回路电阻', `${resistance.toFixed(3)} Ω`], ['电压降', `${(resistance * current).toFixed(2)} V`], ['线路有功损耗', `${(resistance * current ** 2).toFixed(1)} W`]]
    : [['导体电阻率', `${rho.toFixed(4)} Ω·mm²/m`], ['这段导体的电阻', `${resistance.toFixed(3)} Ω`]];
  return <>
    <div className="wire-experiment">
      <div className="wire-model">
        <div className="wire-caption"><span>{gauge ? '剖开回路中的一根导线' : `单芯${stranded ? '多股' : '单股'}结构`}</span><strong>{name} · {area} mm²</strong></div>
        <WireDiagram material={material} area={area} stranded={stranded} />
      </div>
      {gauge && <div className="wire-path" aria-label="模型的两段导线">
        <strong>配电箱</strong><div className="wire-path-legs"><span>相线 L · {length} m</span><span>中性线 N · {length} m</span></div><strong>厨房电器</strong>
        <p>单程 <b>{length} m</b>，两段导线合计 <b>{length * 2} m</b>，模型电流 <b>{current} A</b>。</p>
      </div>}
      <div className="experiment-controls">
        {!gauge && <label className="control-field">导体材料<select value={material} onChange={event => setMaterial(event.currentTarget.value === 'aluminum' ? 'aluminum' : 'copper')}><option value="copper">铜</option><option value="aluminum">铝</option></select></label>}
        {!gauge && <label className="control-field">线芯结构<select value={stranded ? 'stranded' : 'solid'} onChange={event => setStranded(event.currentTarget.value === 'stranded')}><option value="solid">单芯单股</option><option value="stranded">单芯多股</option></select></label>}
        <label className="control-field">导体截面积<select value={area} onChange={event => setArea(Number(event.currentTarget.value))}>{[1.5, 2.5, 4, 6, 10, 16].map(value => <option key={value} value={value}>{value} mm²</option>)}</select></label>
        <label className="control-field"><span>{gauge ? '单程长度' : '导体长度'} <output>{length} m</output></span><input type="range" min="1" max="60" value={length} onChange={event => setLength(event.currentTarget.valueAsNumber)} /></label>
        {gauge && <label className="control-field"><span>模型电流 <output>{current} A</output></span><input type="range" min="1" max="32" value={current} onChange={event => setCurrent(event.currentTarget.valueAsNumber)} /></label>}
      </div>
    </div>
    {gauge && <div className="lab-controls"><button type="button" className="button light" onClick={() => { setArea(2.5); setLength(20); setCurrent(10); }}>恢复实验起点</button></div>}
    <div id="wire-results" className="experiment-results" aria-live="polite">{stats.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
    <p className="experiment-note">{gauge ? '按 20 °C 铜导体及纯电阻回路近似计算。两段导线是长度示意，线条不表示交流电的瞬时方向。实际选线还要核验载流量和保护配合。' : '多股图以七股为例。两种视图均为结构示意。模型按 20 °C 典型电阻率计算，股数只改变示意图，未把绞合长度和制造公差计入电阻。'}</p>
  </>;
}

const panelParts = {
  main: { title: '进线开关', short: '总开关', area: '共同入口', description: '集中控制配电箱下游供电。符合住宅规范要求的进线开关具有隔离功能，能同时断开相线和中性线。' },
  mcb: { title: '空气开关 · 小型断路器（MCB）', short: '空开 MCB', area: 'L1 · 照明示例', description: '响应过负荷和短路。比如照明线路出现低阻抗故障，电流可能快速增大并触发过电流保护。普通 MCB 不检测剩余电流。' },
  sockets: { title: 'S1 · 普通插座的分路保护示例', short: '漏保 RCBO', area: 'S1 · 普通插座', description: '在这个箱体示意中，S1 用一台 RCBO 同时提供过电流和剩余电流保护。按户型图追踪，主卧与客厅插座都归这一路。' },
  kitchen: { title: 'K1 · 厨房的分路保护示例', short: '漏保 RCBO', area: 'K1 · 厨房专用', description: '厨房支路在这套示例中有自己的 RCBO，也同时具备过负荷、短路和剩余电流保护。给定同一类器件，使用的具体型号与参数仍要按现场设计核验。' },
  neutral: { title: '中性线端子排 · N', short: 'N 排', area: '', description: '用于中性线连接。中性线正常工作时可承载电流，带剩余电流保护的回路还要按电气设计处理各自的中性线。' },
  earth: { title: '保护导体端子排 · PE', short: 'PE 排', area: '', description: '用于保护导体连接，维持保护接地连续性。' },
  rccb: { title: '漏电保护器 · 剩余电流断路器（RCCB）', short: '对照漏保 RCCB', area: '', description: '这是英国实拍照片里两台漏保的类型。它检测流出和返回电流的差，需要与过电流保护器件配合。课程示意中的 S1、K1 使用的是兼有两类保护的 RCBO。' },
};

export type PanelPart = keyof typeof panelParts;
const schematicParts = ['main', 'mcb', 'sockets', 'kitchen', 'neutral', 'earth'] as const;

export function PanelExperiment({ active, onSelect }: { active: PanelPart | null; onSelect: (part: PanelPart) => void }) {
  const selected = active ? panelParts[active] : { title: '示意图省略了这台设备', description: '示意图只列出本课要认识的器件。照片中的电源保护器另有用途，不能把它直接当成示意图中的漏保。' };
  return <>
    <div className="panel-experiment">
      <div className="panel-case" role="group" aria-label="配电箱元件示意">{schematicParts.map((id, index) => {
        const part = panelParts[id];
        return <button key={id} type="button" className={`panel-part part-${index}`} aria-label={`${part.short}${part.area ? `，${part.area}` : ''}`} aria-pressed={id === active} onClick={() => onSelect(id)}><span className="breaker-detail" aria-hidden="true" /><strong>{part.short}</strong>{part.area && <small>{part.area}</small>}</button>;
      })}</div>
      <div className="panel-reading"><div id="panel-details" className="experiment-detail" aria-live="polite"><h3>{selected.title}</h3><p>{selected.description}</p></div><button className="button light" type="button" aria-pressed={active === 'rccb'} onClick={() => onSelect('rccb')}>{panelParts.rccb.short}</button></div>
    </div>
    <p className="experiment-note">图中只标出器件位置和功能。实际配电箱须按系统设计选型和安装。</p>
  </>;
}

const faultModes = [
  { label: '正常', result: '三条支路均供电', monitor: '工作电流正常，流出与返回匹配', explanation: '实验假定所有负载处于正常工作状态，保护器保持闭合。' },
  { label: '持续过负荷', result: '厨房插座回路断开', monitor: '过电流保护 · 工作电流持续过大', explanation: '正常路径还在，但假设持续过负荷已达到动作条件。照明和普通插座仍供电。' },
  { label: '漏电', result: '厨房插座回路断开', monitor: '剩余电流保护 · 流出与返回有差额', explanation: '部分电流通过非预期路径返回，差额达到动作条件。其他分路继续供电。' },
  { label: '短路', result: '厨房插座回路断开', monitor: '过电流保护 · 异常通路使电流很大', explanation: '这里假定短路保护只切断厨房分路。真实故障中，上一级是否也动作取决于保护配合。' },
];

export function FaultExperiment() {
  const [active, setActive] = useState(0);
  const mode = faultModes[active];
  return <>
    <div className="scenario-buttons" role="group" aria-label="模拟场景">{faultModes.map(({ label }, index) => <button key={label} type="button" className="button light" onClick={() => setActive(index)} aria-pressed={active === index}>{label}</button>)}</div>
    <div id="scenario-circuits" className="scenario-circuits">{['照明回路', '普通插座回路', '厨房插座回路'].map((label, index) => {
      const tripped = index === 2 && active > 0;
      return <div className={`scenario-circuit${tripped ? ' tripped' : ''}`} key={label}><i /><span>{label}</span><strong>{tripped ? '已断开' : '供电中'}</strong></div>;
    })}</div>
    <div className="experiment-detail" aria-live="polite"><h3>{mode.result}</h3><p><strong>{mode.monitor}</strong></p><p>{mode.explanation}</p></div>
  </>;
}
