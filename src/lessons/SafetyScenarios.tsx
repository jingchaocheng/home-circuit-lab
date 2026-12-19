import { recordSkill } from './skills';
import { TaskTitle } from './SkillsLab';
import { useState } from 'react';

const situations = [
  {
    label: '反复跳闸', detail: '厨房插座回路第二次跳闸。客厅灯还亮，现场没有烟或焦味。', correct: 1,
    choices: ['反复合闸，看看哪次能恢复', '停用这一路，记下当时使用的电器，联系电工', '换额定电流更大的断路器'],
    feedback: ['保护器再次跳闸提示故障可能仍在。继续送电会让故障回路重新带电。', '保持这一路停用。把失电范围、发生时间和当时开启的设备告诉持证电工。', '断路器要与线路的承载能力和保护要求配合。调大额定值可能让导线失去应有的保护。'],
  },
  {
    label: '发热和焦味', detail: '插线板有焦味，插孔边缘变色，目前看不到烟或火。', correct: 2,
    choices: ['用手摸一遍，确认哪里最热', '继续用低功率电器试一下', '停止使用。能安全断电才断电，安排检查'],
    feedback: ['发烫、变形或焦味已经是异常信号，反复触摸会增加烧伤或触电风险。', '换成小功率设备仍会给可能损坏的插线板通电，无法排除接触不良或绝缘损坏。', '避免碰发烫或变形的插头。只有能安全接近正常的外部开关时才断电，请专业人员检查。若开始冒烟或起火，撤离并在安全处拨打 119。'],
  },
  {
    label: '积水和插座', detail: '漏水漫到插座下方，配电箱在积水另一侧。', correct: 0,
    choices: ['不跨积水，提醒其他人远离并求助', '穿普通拖鞋走过去关闸', '先用拖把把插座周围擦干'],
    feedback: ['看不见的带电风险可能在积水和附近金属上。阻止他人进入，联系物业或专业人员处理。', '普通拖鞋无法证明能隔离触电风险。为到达开关而踏入积水并不安全。', '先擦地会把自己带入可能带电的区域。先让人员远离。'],
  },
  {
    label: '疑似触电', detail: '有人抓着电器倒地，是否断电还不确定。', correct: 1,
    choices: ['直接抓住他的胳膊拉开', '不要接触伤者，呼救并拨打 120，能安全断电才断电', '等确认伤者有没有受伤再打电话'],
    feedback: ['电源可能仍连着。直接拉人可能让施救者也成为电流的通路。', '立即呼救并拨打 120，说明疑似触电和是否确认断电。只有能从安全位置操作正常电源开关时才断电。现场安全后，按调度员指示施救。', '触电伤害可能严重，外观不能决定是否需要紧急救助。立即呼救并按调度员指示行动。'],
  },
  {
    label: '冒烟或起火', detail: '电器开始冒烟，烟已经挡住通往配电箱的路。', correct: 2,
    choices: ['穿过烟去关总开关', '泼水把烟压下去', '沿安全路线撤离，在安全地点打 119'],
    feedback: ['安全撤离优先。不要为了断电穿过烟火进入危险区域。', '电气设备可能仍带电，泼水会增加触电风险。', '尽快撤到安全地点，拨打 119，说明地址，有无人员被困，以及可能涉及电气设备。'],
  },
] as const;

export function SafetyScenarios() {
  const [active, setActive] = useState(0);
  const [responses, setResponses] = useState<Partial<Record<number, number>>>({});
  const situation = situations[active];
  const answer = responses[active];
  const count = situations.filter((item, index) => responses[index] === item.correct).length;

  return <>
    <TaskTitle id="safety" /><div className="lab-controls safety-controls" role="group" aria-label="选择用电异常">{situations.map((item, index) => <button className="button light" type="button" key={item.label} aria-pressed={index === active} onClick={() => setActive(index)}>{item.label}</button>)}</div>
    <div className="safety-situation">
      <h3>{situation.label}</h3>
      <p>{situation.detail}</p>
      <p><strong>你先做哪一件事？</strong></p>
      <div className="quiz-options safety-choices">{situation.choices.map((choice, index) => <button className={`button light${answer === index ? index === situation.correct ? ' answer-correct' : ' answer-retry' : ''}`} type="button" key={choice} aria-pressed={answer === index} onClick={() => {
        const next = { ...responses, [active]: index };
        setResponses(next);
        if (situations.every((item,i) => next[i] === item.correct)) recordSkill('safety');
      }}>{choice}</button>)}</div>
      <div aria-live="polite">{answer !== undefined && <div className="experiment-detail safety-feedback"><h3>{answer === situation.correct ? '这个处理更安全' : '想一想这个动作会把你带到哪里'}</h3><p>{situation.feedback[answer]}</p></div>}</div>
    </div>
    {active === 0 && answer === situation.correct && <button className="button light" onClick={() => setActive(situations.length - 1)}>情况变化 · 报修时发现冒烟，再判断</button>}
    <p className="lab-reading" aria-live="polite">已正确判断 {count} / {situations.length} 个情境</p>
  </>;
}
