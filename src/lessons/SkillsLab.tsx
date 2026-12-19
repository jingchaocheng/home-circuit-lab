import { useState } from 'react';
import { recordSkill, tasks, useSkills } from './skills';
import type { CaseStep } from './HomeCase';

export function TaskTitle({ id }: { id: CaseStep }) {
  const skills = useSkills();
  return <p className="section-label">独立练习 · {tasks[id]}{skills.has(id) && '　✓ 已完成'}</p>;
}

const sums = {
  voltage: ['改用 9 V 电源，接入 300 Ω 的单支路并闭合开关。电流是多少？', 'mA', 30, '9 ÷ 300 = 0.03 A，换成毫安要乘 1000。','先用电压除以电阻，得到的是 A，题目要求 mA。'],
  quantities: ['客厅灯 24 W 开 5 小时。假设厨房电器一直以 1200 W 运行，要用几分钟才和灯耗电一样多？','分钟',6,'灯用了 120 Wh，也就是 0.12 度。120 ÷ 1200 = 0.1 小时，即 6 分钟。','先求灯的 Wh，再除以厨房电器的 W。算出小时后还要换成分钟。'],
  panel: ['单相教学模型中两股电流波形一致、方向相反。流出 6.00 A，正常返回 5.95 A。差额是多少？','mA',50,'差额 0.05 A，即 50 mA。这里比较的是差额，不能把它当作家电工作电流。','先把两个安培读数相减，再把结果换成毫安。'],
} as const;

export function NumberTask({ id }: { id: keyof typeof sums }) {
  const [question, unit, correct, explanation, hint] = sums[id];
  const [answer, setAnswer] = useState<boolean>();
  return <section className="case-exercise" id="number-task" tabIndex={-1}>
    <TaskTitle id={id} />
    <form onChange={() => setAnswer(undefined)} onSubmit={event => {
      event.preventDefault();
      const right = Number(new FormData(event.currentTarget).get('value')) === correct;
      setAnswer(right);
      if (right) recordSkill(id);
    }}>
      <label htmlFor={id + '-answer'}>{question}</label>
      <div className="lab-controls numeric-task"><input id={id + '-answer'} required name="value" type="number" step="any" inputMode="decimal" />{unit}
        <button className="button dark">核对结果</button></div>
      <div aria-live="polite">{answer !== undefined && <p className="lab-reading">{answer ? '算对了。' + explanation : hint}</p>}</div>
    </form>
  </section>;
}

export function PathTask() {
  const [answer, setAnswer] = useState<number>();
  const paths = ['M18 64H74M93 64H162', 'M18 64H162', 'M18 64H162M47 64V17H147V64'];
  return <section className="case-exercise">
    <TaskTitle id="loop" /><h3>哪一幅图能让小灯正常工作？</h3>
    <p>假设灯和电源匹配。上下两条线接到同一电源的两端。先从正端走到负端，途中必须经过灯。只在图上找路。</p>
    <div className="path-options">{paths.map((path, index) => <button key={path} className="button light" aria-pressed={answer === index}
      onClick={() => { setAnswer(index); if (index === 1) recordSkill('loop'); }}>
      <svg viewBox="0 0 180 124" role="img" aria-label={['灯前有缺口','经灯回到负端','另有一根线跨过灯'][index]}>
        <g stroke="currentColor" strokeWidth="3" fill="none">
          <path d={path + 'M162 64V106H18'} />
          <circle cx="115" cy="64" r="16" fill="var(--surface)" />
          <path d="M104 53l22 22m0 -22l-22 22" />
        </g><text x="2" y="68">+</text><text x="2" y="111">−</text>
      </svg>图 {['甲','乙','丙'][index]}</button>)}</div>
    <div aria-live="polite">{answer !== undefined && <p className="lab-reading">{['导线有缺口，电流没有完整路径，这是断路。','正确。路径完整，而且没有绕过灯的导线。','上方的导线绕过灯，把电源两端直接相连，形成短路，电流可能很大。切勿实物尝试。'][answer]}</p>}</div>
  </section>;
}

const modes = ['一处控一灯','一处控两灯','两处控一灯'];
export function LightingLab() {
  const [mode, setMode] = useState(0);
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [atDoor, setAtDoor] = useState(false);
  const on = mode === 2 ? a !== b : a;
  const done = useSkills().has('conductors');
  function flip(place: 'door' | 'bed') {
    if (place === 'door') {
      setA(!a);
      setAtDoor(!on);
    } else {
      setB(!b);
      if (atDoor && on) recordSkill('conductors');
      setAtDoor(false);
    }
  }
  return <section className="case-exercise" id="light-controls" tabIndex={-1}>
    <TaskTitle id="conductors" />
    <h3>主卧的灯，进门打开，躺下关掉</h3>
    <p>同一条照明回路可以有不同控制方式。这里画的是控制关系，虚线表示谁能改变灯的状态，省略了供电导线。</p>
    <div className="lab-controls">{modes.map((name,i) => <button className="button light" aria-pressed={mode === i} key={name}
      onClick={() => { setMode(i); setA(false); setB(false); setAtDoor(false); }}>{name}</button>)}</div>
    <div className="switch-room">
      <button aria-pressed={a} onClick={() => flip('door')}>门口<span>拨动</span></button>
      <div className="lights">{(mode === 1 ? ['顶灯','壁灯'] : ['顶灯']).map(label => <div key={label}>
        <i className={on ? 'lit' : ''} />{label} · {on ? '亮' : '灭'}</div>)}</div>
      {mode === 2 ? <button aria-pressed={b} onClick={() => flip('bed')}>床头<span>拨动</span></button> : <div className="bed-label">床头</div>}
    </div>
    <p aria-live="polite" className="lab-reading">{on ? '灯亮。' : '灯灭。'}{[
      '一个开关改变一盏灯的状态。试试能否从床头关灯。',
      '两盏灯一起亮灭。若希望分别控制，就需要两个独立的控制功能。',
      '任意一处拨动都会改变灯的状态。只看某一只开关朝哪边，无法判断灯的亮灭。'
    ][mode]}</p>
    <p>{done ? '已完成门口开灯、床头关灯。再试试反过来操作。' : '请选“两处控一灯”，先在门口开灯，再在床头关灯。'}</p>
    <p className="experiment-note">在<a className="text-link" href="#designer">自由设计</a>中放置灯具和墙壁开关，选中开关，勾选要控制的灯并保存。点选任意一端都能看见控制虚线。</p>
    <p className="experiment-note">“双开”常指面板有两个按键，“双控”指两处可控制同一盏灯。两者描述的事情不同。灯灭不能证明线路可触碰。</p>
  </section>;
}

const records = [
  { title: '甲 · 敷设资料缺失', load: 12, breaker: 16, capacity: null, correct: 2, why: '只知道导线截面积，没有当前敷设、成束和温度条件下的允许载流量，无法完成比较。' },
  { title: '乙 · 厨房同用', load: 18, breaker: 16, capacity: 21, correct: 0, why: '预计负荷 18 A 已超过保护器额定值 16 A。需要重新评估同时用电和分路，不能据此推断何时跳闸。' },
  { title: '丙 · 散热变差', load: 12, breaker: 16, capacity: 14, correct: 0, why: '16 A 超过该条件下导线允许的 14 A。仅换更大断路器会放大差距。' },
  { title: '丁 · 资料齐备', load: 12, breaker: 16, capacity: 19, correct: 1, why: '12 ≤ 16 ≤ 19。只通过了这项比较，压降、短路保护、动作特性等仍待专业核验。' },
];
export function ProtectionFit() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const row = records[index];
  const count = records.filter((item, i) => answers[i] === item.correct).length;
  return <section className="case-exercise" id="fit" tabIndex={-1}>
    <TaskTitle id="gauge" /><h3>同样的断路器，能否配合这条线？</h3>
    <p>把第 7 课要认识的断路器先看成一个负责过电流保护的开关。下面只比较它的额定电流与左右两项。所有数值都是虚构题设，不对应具体线径。</p>
    <div className="lab-controls">{records.map((item,i) => <button className="button light" aria-pressed={i === index} key={item.title} onClick={() => setIndex(i)}>{item.title}{answers[i] === item.correct && ' ✓'}</button>)}</div>
    <div className="fit-values">{['预计负荷','断路器额定值','修正后允许载流量'].map((label,i) => {
      const value = [row.load,row.breaker,row.capacity][i];
      return <div key={label}>{label}<strong>{value === null ? '未知' : value + ' A'}</strong></div>;
    })}</div>
    <p>从左向右，每一项都不大于后一项吗？</p>
    <div className="lab-controls">{['有冲突','符合这项关系','缺少资料'].map((label,i) => <button className="button light" key={label} aria-pressed={answers[index] === i}
      onClick={() => {
        const next = { ...answers, [index]: i };
        setAnswers(next);
        if (records.every((item,j) => item.correct === next[j])) recordSkill('gauge');
      }}>{label}</button>)}</div>
    <div aria-live="polite">{answers[index] !== undefined && <p className="lab-reading">{answers[index] === row.correct ? '判断正确。' : '再对照一下。'}{row.why}</p>}</div>
    <p className="experiment-note">本轮已判断正确 {count} / 4。只做纸面核对，不能据此更换保护器。 <a className="text-link" target="_blank" rel="noreferrer" href="https://www.electrical-installation.org/enwiki/Practical_values_for_a_protective_scheme">施耐德电气 · 保护配合条件</a></p>
  </section>;
}
