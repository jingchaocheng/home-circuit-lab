import { recordSkill } from './skills';
import { TaskTitle } from './SkillsLab';
import { useLayoutEffect, useRef, useState } from 'react';
import { pathLine } from '../designer/plan';

const lengths = {
  short: { label: '样本甲', feedback: '重新准备线头。裸铜太短时，绝缘层可能进到夹持区，端子无法可靠夹住金属。' },
  matched: { label: '样本乙', feedback: '图中铜芯进入夹持区，端子外没有裸铜。机械牢固程度还要单独检查，不能靠亮灯判断。' },
  long: { label: '样本丙', feedback: '重新准备线头。剥得过长，端子外会留出裸露金属，可能意外碰到相邻导体。' },
};

const spliceSteps = ['抬起手柄', '分别插入两根线', '压下手柄'];
const spliceStates = [
  '模型电源断开。选好线头后，先抬起手柄。',
  '夹持口已打开。两根导线分别进入各自的孔。',
  '导线已插入。压下手柄，让夹持机构夹住导体。',
  '已合上手柄。观察两根铜芯是否到位、端子外是否有裸铜，再检查模型。',
];

export function ConnectorWorkshop() {
  const [length, setLength] = useState<keyof typeof lengths>('matched');
  const [step, setStep] = useState(0);
  const ready = step === spliceSteps.length;
  const [judgment, setJudgment] = useState<keyof typeof lengths>();
  const [found, setFound] = useState<string[]>([]);
  const checked = ready && judgment !== undefined;
  const raised = step === 1 || step === 2;
  const placed = step >= 2;
  function judge(choice: keyof typeof lengths) {
    setJudgment(choice);
    if (choice !== length) return;
    const next = [...new Set([...found, length])];
    setFound(next);
    if (next.length === 3) recordSkill('materials');
  }

  return <section className="case-exercise" id="splice-workshop" tabIndex={-1} aria-labelledby="splice-title">
    <TaskTitle id="materials" /><h3 id="splice-title">模拟操作 · 用双孔手柄端子接起两段线</h3>
    <p>这是电池小灯的一根断开的导线。两段线需要在同一个连接点导通，练习时其余线路已经搭好。三个样本的裸铜长度不同。完成夹持后，观察橙色铜芯、蓝色绝缘层和压片的位置。全程保持模型断电。</p>
    <div className="splice-layout">
      <div className="splice-figure" data-raised={raised} data-placed={placed} data-length={length}>
        <div className="splice-drawing" role="img" aria-label={`双孔端子剖面示意。手柄${raised ? '抬起' : '压下'}，两根${lengths[length].label}的导线${placed ? '已插入' : '尚未插入'}。`}>
          {[1, 2].map(port => <div className="splice-row" key={port}><span className="splice-line"><i /><b /></span><span className="splice-slot"><i /></span></div>)}
          <span className="splice-bus" />
        </div>
        <p>两个夹口 · 同一个导电连接点</p>
      </div>
      <div className="splice-actions">
        <label className="control-field">模型里的线头<select value={length} onChange={event => { setLength(event.currentTarget.value as keyof typeof lengths); setStep(0); setJudgment(undefined); }}>{Object.entries(lengths).map(([id, option]) => <option key={id} value={id}>{option.label}{found.includes(id) && " ✓"}</option>)}</select></label>
        <ol>{spliceSteps.map((label, index) => <li key={label}><button type="button" className={`button ${step === index ? 'dark' : 'light'}`} disabled={step !== index} onClick={() => setStep(index + 1)}>{label}{step > index && <span aria-label="已完成">✓</span>}</button></li>)}</ol>
        <button type="button" className="text-link splice-reset" onClick={() => { setStep(0); setJudgment(undefined); }}>重新练习</button>
      </div>
    </div>
    {ready && <div className="lab-controls">{(['short','matched','long'] as const).map((choice, i) => <button key={choice} className="button light" aria-pressed={judgment === choice} onClick={() => judge(choice)}>{['绝缘进入夹持区','铜芯位置合适','端子外有裸铜'][i]}</button>)}</div>}
    <div className="experiment-detail wiring-result" aria-live="polite">
      <strong>{!checked ? '模型保持断电' : length === 'matched' ? '外观符合示例' : '检查未通过，保持断电'}</strong>
      <p>{checked ? (judgment === length ? '判断正确。' : '再看一遍图。') + lengths[length].feedback : spliceStates[step]}</p>
    </div>
    <p className="experiment-note">已辨认 {found.length} / 3。{found.length < 3 ? '切换上方样本，找齐三种情况。' : '三种情况都找到了。'}</p>
  </section>;
}

const outletLoads = [
  { title: '主卧插座', name: '设备 A', milliamps: 100, x: 278 },
  { title: '客厅插座', name: '设备 B', milliamps: 200, x: 493 },
] as const;
const diagramSize = { width: 640, height: 248 };

export function OutletBranching() {
  const [supply, setSupply] = useState(true);
  const [bedroomOn, setBedroomOn] = useState(true);
  const [livingOn, setLivingOn] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const total = supply ? (bedroomOn ? outletLoads[0].milliamps : 0) + (livingOn ? outletLoads[1].milliamps : 0) : 0;

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const flags = [bedroomOn, livingOn];
    const faded = '#718887';
    const warm = '#ffd18b';
    const cool = '#a7d6ed';
    ctx.clearRect(0, 0, diagramSize.width, diagramSize.height);
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.strokeStyle = supply ? warm : faded;
    pathLine(ctx, [[126, 72], [493, 72]]);
    ctx.strokeStyle = supply ? cool : faded;
    pathLine(ctx, [[126, 200], [493, 200]]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#9fbabf';
    ctx.strokeRect(24, 70, 102, 132);
    ctx.fillStyle = '#e0eeef';
    ctx.textAlign = 'center';
    ctx.font = '600 20px "Microsoft YaHei", sans-serif';
    ctx.fillText('共同上游', 75, 125);
    ctx.fillText('6 V 模型', 75, 155);
    ctx.fillText('+', 149, 61);
    ctx.fillText('−', 149, 223);

    outletLoads.forEach(({ x, title, name }, index) => {
      const plugged = flags[index];
      const working = plugged && supply;
      ctx.fillStyle = '#e0eeef';
      ctx.fillText(title, x, 48);
      ctx.lineWidth = 3;
      ctx.strokeStyle = supply ? warm : faded;
      pathLine(ctx, [[x, 72], [x, plugged ? 112 : 96]]);
      ctx.strokeStyle = supply ? cool : faded;
      pathLine(ctx, [[x, 200], [x, plugged ? 157 : 174]]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = working ? warm : faded;
      ctx.fillStyle = working ? '#665339' : '#293c42';
      ctx.fillRect(x - 55, 111, 110, 47);
      ctx.strokeRect(x - 55, 111, 110, 47);
      ctx.fillStyle = working ? '#ffe8ba' : '#c1d0d0';
      ctx.fillText(name, x, 142);
    });
  }, [bedroomOn, livingOn, supply]);

  return <section className="case-exercise" id="outlet-branch-lab" tabIndex={-1} aria-labelledby="outlet-branch-title">
    <h3 id="outlet-branch-title">并联实验 · 拔掉一个用电设备会怎样？</h3>
    <p>把两室一厅的 S1 普通插座回路简化成低压模型。先拔掉主卧的设备，再试着关闭共同上游，比较两种情况下客厅设备和总电流的变化。</p>
    <canvas className="teaching-diagram" ref={canvas} width={diagramSize.width} height={diagramSize.height} role="img" aria-label="低压并联示意。主卧插座和客厅插座各接在同一对供电线上。正负供电线分别独立，支路设备可单独拔掉。" />
    <div className="lab-controls" role="group" aria-label="操作并联模型">
      <button type="button" className="button light" onClick={() => setBedroomOn(!bedroomOn)}>{bedroomOn ? '拔掉主卧设备' : '接回主卧设备'}</button>
      <button type="button" className="button light" onClick={() => setLivingOn(!livingOn)}>{livingOn ? '拔掉客厅设备' : '接回客厅设备'}</button>
      <button type="button" className="button dark" onClick={() => setSupply(!supply)}>{supply ? '关闭共同上游' : '恢复共同上游'}</button>
    </div>
    <dl className="experiment-results" aria-live="polite">
      <div><dt>主卧设备</dt><dd>{supply && bedroomOn ? '运行 · 100 mA' : bedroomOn ? '上游断开' : '已拔掉'}</dd></div>
      <div><dt>客厅设备</dt><dd>{supply && livingOn ? '运行 · 200 mA' : livingOn ? '上游断开' : '已拔掉'}</dd></div>
      <div><dt>共同上游电流</dt><dd>{total} mA</dd></div>
    </dl>
    <p className="lab-reading">{supply ? '上游仍供电时，每个插座两端仍有模型电压。拔掉设备只改变它自己的用电支路。' : '共同上游断开后，两路设备都无法从这个模型电源取电。'}</p>
    <p className="experiment-note">电压和电流均为本题的虚拟读数。家庭保护地线和交流供电细节见下方的实体分支说明。</p>
  </section>;
}
