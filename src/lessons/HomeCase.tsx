import { useLayoutEffect, useRef } from 'react';
import { formatPower, makeDesign } from '../designer/model';
import { renderPlan } from '../designer/plan';

export const courseHome = makeDesign('sample');
export const circuitLabels = { lighting: 'L1', socket: 'S1', kitchen: 'K1' } as const;

const caseSteps = {
  loop: { title: '主卧灯需要一条完整通路', prompt: '先在户型图里找主卧灯。接下来用电池模型重现“开关一合，灯就亮”，想一想灯熄灭时，除了开关还有哪里可能断开。' },
  voltage: { title: '主卧灯和客厅灯能各自工作', prompt: '追踪两盏灯到照明回路。用低压实验比较一条支路和两条并联支路，再解释为什么开另一盏灯时，供电端的总电流可能变化。' },
  quantities: { title: '给两台设备读铭牌', prompt: '客厅灯和厨房电器都写了 W。先读样例标牌，猜一猜只根据 W 能不能判断今晚谁用电更多。再到实验里给功率加上运行时间。' },
  conductors: { title: '追踪厨房电器的工作与保护路径', prompt: 'K1 用一条线表示整条厨房回路的归属。把镜头拉近到一台需要保护接地的金属外壳电器，沿图找出 L、N 和 PE 各到哪里。' },
  materials: { title: '从线材标签看到接头', prompt: '给主卧插座回路附一张虚构的线材标签“3 × 2.5 mm²”。先用横截面查明 3 和 2.5 分别指什么，再上桌面模型练习用端子接起两段线。' },
  gauge: { title: '比较主卧和厨房的两段假想线路', prompt: '给主卧插座和厨房电器各设一个教学情境。即便两段线的标称截面积相同，也要分别判断模型里的压降和现场还缺的资料。' },
  panel: { title: '从主卧插座追到箱门标签', prompt: '这套房的箱门标签给三条回路编了号。跟着“房间里的点位 → 分路 → 箱门标签”读一遍，再看空开和漏保各保护什么。' },
  circuits: { title: '一条 S1 回路供主卧和客厅插座使用', prompt: '先弄明白同一回路为什么可以用多个插座，再换到厨房 K1 的跳闸情境，练习用失电范围写清报修信息。' },
  safety: { title: '同一间厨房，先看有没有紧急危险', prompt: '设想厨房异常从跳闸变成了冒烟，或者配电箱前有积水。把识别回路的任务先放下，在情境练习里判断怎样让人员远离危险并求助。' },
  practice: { title: '用熟悉的两室一厅做最后一次导练', prompt: '在这张图上追踪照明、普通插座和厨房回路。随后换到一张从未布过点位的一室一厅，从需求清单独立画一份沟通草图。' },
};

export type CaseStep = keyof typeof caseSteps;

export function CoursePlan() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (canvas.current) renderPlan(canvas.current, { ...courseHome, hero: true, paper: true });
  }, []);

  return <figure className="course-plan">
    <canvas ref={canvas} width={800} height={480} role="img" aria-label="两室一厅平面图。配电箱在入户处，卧室在左侧，客厅和厨房在右侧。下方列有各回路点位。" />
    <figcaption className="plan-key">{courseHome.circuits.map((circuit, index) => <div key={circuit.id}>
      <span><i className={`legend-line ${['lighting', 'socket', 'dedicated'][index]}`} />{circuitLabels[circuit.id as keyof typeof circuitLabels]} {circuit.name}</span>
      <small>{courseHome.points.filter(point => point.circuit === circuit.id).map(point => point.name).join('、')}</small>
    </div>)}</figcaption>
  </figure>;
}

export function HomeCase({ step }: { step: CaseStep }) {
  const entry = caseSteps[step];
  return <section className="home-case" aria-label="贯穿课程的两室一厅案例">
    <p className="section-label">贯穿案例 · 两室一厅</p>
    <h2>{entry.title}</h2>
    <p>{entry.prompt}</p>
    <details><summary>{step === 'loop' ? '认识这套两室一厅' : '查看同一套户型'}</summary><CoursePlan /></details>
  </section>;
}

const labelPoints = courseHome.points.filter(point => point.id === 'light-3' || point.id === 'appliance-1');

export function CaseNameplates() {
  return <div className="nameplate-list" aria-label="两室一厅的教学铭牌">{labelPoints.map(point => <div className="nameplate" key={point.id}>
    <strong>{point.name}</strong><span>额定电压 220 V~</span><span>额定输入功率 {formatPower(point.watts)}</span>
  </div>)}</div>;
}
