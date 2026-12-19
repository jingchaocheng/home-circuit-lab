import { useEffect } from 'react';
import { recordSkill } from '../lessons/skills';
import { TaskTitle } from '../lessons/SkillsLab';
import { formatPower, makeDesign, type Design } from './model';

export function errorExample(): Design {
  const design = makeDesign('sample');
  design.points.push({ id: 'lamp-extra', type: 'light', name: '阅读灯', x: 122, y: 86, watts: 15, circuit: 'socket' });
  return design;
}

export function Guided({ design, loadExample }: { design: Design; loadExample: () => void }) {
  const original = makeDesign('sample');
  const extra = design.points.filter(item => !original.points.some(point => point.id === item.id));
  const lamp = extra.find(point => point.type === 'light');
  const total = design.points.reduce((sum, point) => sum + point.watts, 0);
  const lighting = design.points.reduce((sum, point) => sum + (point.circuit === 'lighting' ? point.watts : 0), 0);
  const changed = original.points.some(base => !design.points.some(point => point.id === base.id && point.circuit === base.circuit && point.watts === base.watts));
  const issue = changed || extra.length > 1 ? '保留原有点位和分组，只增加一盏灯。可以撤销或重载模板。'
    : !lamp ? '选“灯具”，点击左上角主卧里的空白处。原有三盏灯共 57 W，加灯后应该是多少？'
    : !(lamp.x > 73 && lamp.x < 315 && lamp.y > 38 && lamp.y < 225) ? '把新增灯具拖进左上角的主卧。'
    : lamp.watts !== 15 || !lamp.name.includes('阅读灯') ? '选中新增灯具，名称填“阅读灯”，功率填 15 W，选择所属回路，再保存修改。'
    : lamp.circuit !== 'lighting' ? '全屋合计已经多了 15 W，照明却仍是 57 W。选中阅读灯，修改所属回路并保存。'
    : '';
  useEffect(() => { if (!issue) recordSkill('practice'); }, [issue]);
  return <section className="case-exercise">
    <TaskTitle id="practice" />
    <h3>主卧增加一盏 15 W 阅读灯</h3>
    <p>使用两室一厅的练习副本。把灯命名为“阅读灯”，归到原照明回路。也可以载入一张分组有误的图，找出错处。</p>
    <div className="lab-controls"><button className="button light" onClick={loadExample}>载入错图练习</button>
      <strong>照明 {formatPower(lighting)}　全屋 {formatPower(total)}</strong></div>
    <div aria-live="polite"><p className="lab-reading">{issue || '完成。照明由 57 W 增至 72 W。按这张图，只断开普通插座时，阅读灯仍能工作。'}</p></div>
    {!issue && <a className="text-link" href="#assignment">换一室一厅独立作图 →</a>}
  </section>;
}
