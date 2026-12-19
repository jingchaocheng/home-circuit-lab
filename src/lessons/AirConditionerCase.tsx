import { recordSkill } from './skills';
import { TaskTitle } from './SkillsLab';
import { useLayoutEffect, useRef, useState } from 'react';
import { planSize, type Circuit, type Point } from '../designer/model';
import { renderPlan } from '../designer/plan';
import { courseHome } from './HomeCase';

const acCircuit: Circuit = { id: 'ac1', name: '主卧空调专用回路', color: 3 };
const acPoint: Point = { id: 'bedroom-ac', type: 'ac', name: '主卧挂机供电点', x: 259, y: 69, circuit: acCircuit.id, watts: 3050 };
const bedroomCase = { ...courseHome, circuits: [...courseHome.circuits, acCircuit], points: [...courseHome.points, acPoint] };
const nameplateFields = [
  { label: '额定制冷量', value: '2,600 W', feedback: '这是额定工况下的制冷能力。它和输入功率都能用 W 表示，要看前面的项目名称。' },
  { label: '额定制冷输入功率', value: '580 W', feedback: '这是额定制冷工况的电输入功率。最大输入电流要从以 A 为单位的项目里找。' },
  { label: '最大输入电流', value: '14.5 A', feedback: '对，这就是本机型参数表的最大输入电流。它可以交给电工核对，墙内线径和保护器还需要结合安装说明及现场条件。' },
] as const;

export function AirConditionerCase() {
  const [answer, setAnswer] = useState<(typeof nameplateFields)[number]>();
  const [selected, setSelected] = useState<'ac1' | 'socket'>('ac1');
  const [pick, setPick] = useState<string>();
  const map = useRef<HTMLCanvasElement>(null);
  const endpoint = selected === 'ac1' ? '主卧挂机供电点' : '主卧插座、客厅插座';

  useLayoutEffect(() => {
    if (!map.current) return;
    const points = bedroomCase.points.filter(point => point.type === 'panel' || point.circuit === selected);
    renderPlan(map.current, { ...bedroomCase, points, selectedCircuit: selected, hero: true, paper: true });
  }, [selected]);

  return <section className="case-exercise" id="bedroom-ac-case" tabIndex={-1} aria-labelledby="bedroom-ac-title">
    <TaskTitle id="circuits" /><h3 id="bedroom-ac-title">主卧挂机案例 · 从铭牌读到配电箱</h3>
    <p>假设给这套两室一厅的主卧增设一台挂机。以下是从美的 KFR-26GW/N8XHB1 说明书摘录的参数，额定供电为 220 V~ / 50 Hz。</p>
    <fieldset className="exercise-fields">
      <legend>电工问这台机器的最大输入电流，应给出哪一项？</legend>
      <div className="nameplate-list">{nameplateFields.map(field => <button className="nameplate protection-plate" type="button" key={field.label} aria-pressed={answer === field} onClick={() => { setAnswer(field); if (pick === '主卧挂机' && field === nameplateFields[2]) recordSkill('circuits'); }}><strong>{field.label}</strong><span>{field.value}</span></button>)}</div>
      <div aria-live="polite">{answer && <p className="lab-reading">{answer.feedback}</p>}</div>
    </fieldset>
    <fieldset className="exercise-fields">
      <legend>同在主卧，挂机和普通插座各归哪一路？</legend>
      <div className="lab-controls" role="group" aria-label="对照普通插座和空调回路">
        <button type="button" className="button light" aria-pressed={selected === 'socket'} onClick={() => setSelected('socket')}>S1 普通插座</button>
        <button type="button" className="button light" aria-pressed={selected === 'ac1'} onClick={() => setSelected('ac1')}>AC1 主卧空调</button>
      </div>
      <figure className="course-plan">
        <canvas ref={map} width={planSize.width} height={planSize.height} role="img" aria-label={`两室一厅回路图，当前显示入户配电箱与${endpoint}的归属关系。`} />
        <figcaption className="lab-reading ac-plan-caption" aria-live="polite">{selected === 'ac1' ? '箱门 AC1 主卧空调 → 主卧挂机供电点。主卧的普通插座仍属于 S1。' : '箱门 S1 普通插座 → 主卧插座、客厅插座。主卧挂机在本例另有 AC1。'}</figcaption>
      </figure>
    </fieldset>
    <fieldset className="exercise-fields"><legend>假设只有 S1 停电，主卧里哪台设备仍有供电？</legend>
      <div className="lab-controls">{['插在普通插座的台灯','主卧挂机','两台都没有'].map(label => <button key={label} className="button light" aria-pressed={pick === label} onClick={() => {
        setPick(label);
        if (label === '主卧挂机' && answer === nameplateFields[2]) recordSkill('circuits');
      }}>{label}</button>)}</div>
      <div aria-live="polite">{pick && <p className="lab-reading">{pick === '主卧挂机' ? '对，主卧挂机仍由 AC1 供电。' : '切换上面的图。S1 连接台灯所在的插座，AC1 才连接挂机。'}{answer !== nameplateFields[2] && ' 还需要找到铭牌上的最大输入电流。'}</p>}</div>
    </fieldset>
    <p className="experiment-note">图中的线表示回路归属。这个案例只在课程里扩展原户型。</p>
  </section>;
}
