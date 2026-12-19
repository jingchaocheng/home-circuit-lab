import { useState, type FormEvent } from 'react';
import { CoursePlan, circuitLabels, courseHome } from './HomeCase';

const drawingViews = [['plan', '户型图'], ['diagram', '分路简图'], ['label', '箱门标签']] as const;

export function PlanReading() {
  const [view, setView] = useState<(typeof drawingViews)[number][0]>('plan');
  const [answer, setAnswer] = useState<string>();

  return <section className="case-exercise" id="plan-reading" tabIndex={-1} aria-labelledby="read-plan-title">
    <h3 id="read-plan-title">读图练习 · 从主卧插座找到箱门编号</h3>
    <p>主卧灯和主卧插座虽然在同一房间，但各有归属。用下面三种表示追踪主卧插座，找出它对应的编号。</p>
    <div className="lab-controls" role="group" aria-label="图纸视图">{drawingViews.map(([id, label]) => <button type="button" key={id} className="button light" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}</div>
    {view === 'plan' && <CoursePlan />}
    {view === 'diagram' && <div className="branch-diagram" aria-label="配电分路简图">
      <p>电源进线 → 总开关</p>
      <ul>{courseHome.circuits.map(circuit => <li key={circuit.id}>
        <strong>{circuitLabels[circuit.id as keyof typeof circuitLabels]} · {circuit.name}</strong>
        <span>{courseHome.points.filter(point => point.circuit === circuit.id).map(point => point.name).join('、')}</span>
      </li>)}</ul>
      <small>每条线表示分组关系。图中省略了具体导体、端子和接线方式。</small>
    </div>}
    {view === 'label' && <dl className="box-labels" aria-label="示例箱门标签">
      <div><dt>总</dt><dd>进线开关</dd></div>
      {courseHome.circuits.map(circuit => <div key={circuit.id}><dt>{circuitLabels[circuit.id as keyof typeof circuitLabels]}</dt><dd>{circuit.name}</dd></div>)}
    </dl>}
    <div className="lab-controls" role="group" aria-label="主卧插座属于哪一路">{Object.values(circuitLabels).map(label => <button type="button" className="button light" aria-pressed={answer === label} key={label} onClick={() => setAnswer(label)}>选 {label}</button>)}</div>
    <div aria-live="polite">{answer && <p className="lab-reading">{answer === 'S1' ? '找到 S1 了。主卧插座和客厅插座都归 S1。主卧灯走 L1，可用它练一次反向找点位。' : answer === 'L1' ? 'L1 能找到主卧灯。再沿主卧插座旁的线路看一遍，同屋的两个点位分别归哪一路？' : 'K1 对应厨房电器。回到简图，从“主卧插座”向上找到分路编号。'}</p>}</div>
  </section>;
}

const protectionSamples = [
  { id: '甲', marks: ['C16'], kind: '小型断路器（MCB，常叫空开）', explanation: '负责过负荷和短路保护。这里 C 表示脱扣特性，16 表示额定电流 16 A。' },
  { id: '乙', marks: ['40 A', 'IΔn 30 mA', 'T'], kind: '剩余电流断路器（RCCB，常叫漏保）', explanation: '负责剩余电流保护，需要另配过电流保护。40 A 是这台器件的额定电流，30 mA 是额定剩余动作电流。' },
  { id: '丙', marks: ['C16', 'IΔn 30 mA', 'T'], kind: '带过电流保护的剩余电流断路器（RCBO，也常叫漏保）', explanation: '同时具备过负荷、短路和剩余电流保护。面板上标出了这两类保护对应的不同参数。' },
] as const;

export function ProtectionReading() {
  const [chosen, setChosen] = useState<(typeof protectionSamples)[number]>();
  return <section className="case-exercise" id="protection-reading" tabIndex={-1} aria-labelledby="protection-title">
    <h3 id="protection-title">器件识读 · 哪个示例同时提供两类保护？</h3>
    <p>比较三种虚构面板上的关键标记。选出能同时提供过电流保护和剩余电流保护的器件。实际器件需按型号查阅制造商资料。</p>
    <div className="nameplate-list" role="group" aria-label="比较三种保护器件示例">{protectionSamples.map(sample => <button className="nameplate protection-plate" type="button" key={sample.id} aria-pressed={chosen?.id === sample.id} onClick={() => setChosen(sample)}>
      <strong>示例{sample.id}</strong>{sample.marks.map(mark => <span key={mark}>{mark}</span>)}
    </button>)}</div>
    <div aria-live="polite">{chosen && <div className="experiment-detail"><h4>{chosen.kind}</h4><p>{chosen.explanation}</p><p>{chosen.id === '丙' ? '这就是本题要求的两类保护。T 是器件的试验标记。' : '这台器件负责其中一类。继续找同时标出过电流特性和额定剩余动作电流的示例。'}</p></div>}</div>
  </section>;
}

const protectionScenarios = [
  { title: '情境一 · 流出与返回相同', out: '20 A', back: '20 A', difference: '0 mA', answer: 'overcurrent', explanation: '两侧读数相同，剩余电流为零。题目假设 20 A 已持续一段时间，应结合断路器额定值和时间特性检查过负荷。' },
  { title: '情境二 · 有一部分未按原路返回', out: '6.00 A', back: '5.95 A', difference: '50 mA', answer: 'residual', explanation: '两侧相差 0.05 A，也就是 50 mA。虽然工作电流没有很大，差额仍是剩余电流保护所关注的量。' },
] as const;

export function ProtectionScenario() {
  const [active, setActive] = useState(0);
  const [answer, setAnswer] = useState<'overcurrent' | 'residual'>();
  const scenario = protectionScenarios[active];
  return <section className="case-exercise" id="protection-scenario" tabIndex={-1} aria-labelledby="protection-scenario-title">
    <h3 id="protection-scenario-title">看读数判断 · 电流偏大，还是少了回程？</h3>
    <p>假设 K1 使用本课示例的 C16、IΔn 30 mA RCBO。下面是虚拟仪表的两组读数。先选该关注哪类保护，再展开解析。模型用于区分两个量。</p>
    <div className="lab-controls" role="group" aria-label="保护情境">{protectionScenarios.map(({ title }, index) => <button type="button" className="button light" key={title} aria-pressed={active === index} onClick={() => { setActive(index); setAnswer(undefined); }}>{title}</button>)}</div>
    <dl className="experiment-results" aria-live="polite"><div><dt>流出电流</dt><dd>{scenario.out}</dd></div><div><dt>返回电流</dt><dd>{scenario.back}</dd></div><div><dt>流出与返回的差额</dt><dd>{answer ? scenario.difference : "先心算"}</dd></div></dl>
    <div className="lab-controls" role="group" aria-label="选择应关注的保护"><button type="button" className="button light" aria-pressed={answer === 'overcurrent'} onClick={() => setAnswer('overcurrent')}>关注过电流</button><button type="button" className="button light" aria-pressed={answer === 'residual'} onClick={() => setAnswer('residual')}>关注剩余电流</button></div>
    <div aria-live="polite">{answer && <p className="lab-reading">{answer === scenario.answer ? '判断正确。' : '再区分工作电流和两边的差额。'}{scenario.explanation}</p>}</div>
  </section>;
}

const wireFactors = [
  { id: 'load', label: '预计负荷和线路长度', needed: true },
  { id: 'routing', label: '敷设方式、环境温度及成束情况', needed: true },
  { id: 'protection', label: '现有或计划配置的保护装置', needed: true },
  { id: 'color', label: '仅看电线外皮颜色', needed: false },
] as const;

export function WireDecision() {
  const [dropAnswer, setDropAnswer] = useState<string>();
  const [choices, setChoices] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  return <section className="case-exercise" aria-labelledby="wire-decision-title">
    <h3 id="wire-decision-title">选线判断 · 同样粗，为什么还要分别核验？</h3>
    <p>把两个点位想象成同材质、同标称截面积的铜导线，单程数据仅用于本题。</p>
    <dl className="wire-comparison"><div><dt>S1 · 主卧插座</dt><dd>2.5 mm² · 单程 12 m · 单独敷设</dd></div><div><dt>K1 · 厨房电器</dt><dd>2.5 mm² · 单程 25 m · 与其他回路成束</dd></div></dl>
    <fieldset className="exercise-fields"><legend>在同电流、同温度的简化模型中，哪段线的压降更大？</legend>
      <div className="lab-controls">{['主卧段', '厨房段', '一样大'].map(answer => <button type="button" key={answer} className="button light" aria-pressed={dropAnswer === answer} onClick={() => setDropAnswer(answer)}>{answer}</button>)}</div>
      <div aria-live="polite">{dropAnswer && <p className="lab-reading">{dropAnswer === '厨房段' ? '对。其他参数相同时，25 m 的厨房段往返更长，电阻和压降更大。' : '试着在上面的实验里只改长度。截面积相同，较长一段的往返电阻仍会更大。'}</p>}</div>
    </fieldset>
    <fieldset className="exercise-fields"><legend>要请电工判断实际用线，还需要核对哪些信息？</legend>
      <div className="exercise-checks">{wireFactors.map(factor => <label className="check-label" key={factor.id}><input type="checkbox" checked={choices.includes(factor.id)} onChange={event => {
        setChoices(event.currentTarget.checked ? [...choices, factor.id] : choices.filter(id => id !== factor.id));
        setChecked(false);
      }} />{factor.label}</label>)}</div>
      <button type="button" className="button dark" onClick={() => setChecked(true)}>核对选线资料</button>
      <div aria-live="polite">{checked && <p className="lab-reading">{wireFactors.every(factor => choices.includes(factor.id) === factor.needed) ? '三类资料已选齐。长度影响压降，成束和温度影响散热，还要把预计电流和保护装置一起核验。' : '再找一遍与电流、压降、散热和保护配合有关的资料。外皮颜色不能用来判断允许载流量。'}</p>}</div>
    </fieldset>
  </section>;
}

type RepairNote = { time: string; range: string; running: string };

export function RepairReport() {
  const [submitted, setSubmitted] = useState<RepairNote>();

  function checkReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted({ time: String(data.get('time')).trim(), range: String(data.get('range')).trim(), running: String(data.get('running')).trim() });
  }

  return <section className="case-exercise" id="repair" tabIndex={-1} aria-labelledby="repair-title">
    <h3 id="repair-title">报修练习 · 只根据观察写一条说明</h3>
    <p>晚饭前约 18:40，K1 对应的厨房台面插座断电，客厅灯还亮。断电前厨房电器正在运行。你从安全位置观察到这些现象，没有看到冒烟或积水。</p>
    <form className="exercise-form" onSubmit={checkReport} onChange={() => setSubmitted(undefined)}>
      <label className="control-field">什么时候发生？<input name="time" required pattern=".*\S.*" maxLength={80} /></label>
      <label className="control-field">哪里没电，哪里仍有电？<input name="range" required pattern=".*\S.*" maxLength={120} /></label>
      <label className="control-field">当时有哪些设备正在用？<input name="running" required pattern=".*\S.*" maxLength={120} /></label>
      <button type="submit" className="button dark">生成并核对报修说明</button>
    </form>
    <div aria-live="polite">{submitted && <div className="experiment-detail repair-review">
      <h4>你的报修草稿</h4>
      <p>时间：{submitted.time}<br />失电范围：{submitted.range}<br />当时运行：{submitted.running}</p>
      <h4>对照观察记录</h4>
      <p>18:40 左右，厨房台面插座没电，客厅灯仍亮。断电前厨房电器在运行。已停止使用，请协助检查。</p>
      <p>检查有没有把“正在使用某台电器”写成“已经确定由它引起”。原因仍需现场核验。草稿只在本页显示。</p>
    </div>}</div>
  </section>;
}
