import { useState } from 'react';
import domesticImage from '../assets/domestic-panel.jpg';
import { PhotoWindow, photoOutline } from './PhotoWindow';
import panelImage from '../assets/residential-distribution-board.jpg';
import { PanelExperiment, type PanelPart } from './Experiments';

const original = { src: panelImage, width: 1721, height: 1300 };
const overview = { x: 178, y: 490, width: 1390, height: 308 };
const photoSource = 'https://commons.wikimedia.org/wiki/File:RCD_Protection_Consumer_Dual_Split-Load.jpg';
const productSheet = 'https://docs.electrium.co.uk/Datasheets/DataSheet_NHRS10SSLHI.pdf';

const photoParts = {
  main: {
    number: '1', title: '总开关', zone: '最右侧',
    bounds: { x: 1338, y: 564, width: 185, height: 192 },
    crop: { x: 1325, y: 542, width: 212, height: 227 },
    visible: '这台箱子的最右边有一组红色联动手柄。箱体型号 NHRS10SSLHI 的资料把这里列为 100 A 双极总开关。',
    mapping: '对应下方示意图的「总开关 · 共同入口」，负责这台箱子下游的整体供电。换一个箱子时，先找「总开关」「总闸」等标签，再用型号资料确认。',
  },
  mcb: {
    number: '2', title: '空开 MCB', zone: '左侧一排中的一只',
    bounds: { x: 382, y: 564, width: 86, height: 201 },
    crop: { x: 361, y: 547, width: 129, height: 226 },
    visible: '框中的小开关面板写着 MCB，并印有 B16。B 是脱扣特性，16 表示额定电流 16 A。',
    mapping: '对应示意图的「空开 MCB · L1 照明示例」。它们同属小型断路器。要知道实物接的是哪一路，继续找箱门上的回路标签。',
  },
  rccb: {
    number: '3', title: '漏保 RCCB', zone: '两处带黄色试验按钮的位置',
    bounds: { x: 628, y: 558, width: 154, height: 211 },
    crop: { x: 617, y: 543, width: 178, height: 239 },
    visible: '两台面板都标有 RCD 和 80 A、30 mA，并带黄色试验按钮。厂家的型号资料确认它们是 RCCB。30 mA 指额定剩余动作电流。',
    mapping: '对应示意图旁的「对照漏保 RCCB」。示意图的 S1、K1 则用 RCBO，把剩余电流和过电流保护装在同一器件里。核对型号才能区分两种漏保。',
  },
} as const;
type PhotoPart = keyof typeof photoParts;
const photoPartIds = ['main', 'mcb', 'rccb'] as const;
const secondRccb = { x: 1191, y: 555, width: 143, height: 210 };

const domestic = { src: domesticImage, width: 1080, height: 1440 };
const face = { x: 62, y: 610, width: 1018, height: 494 };
const domesticParts = [
  { id: 'main', name: '联动手柄', bounds: { x: 100, y: 707, width: 335, height: 365 },
    crop: { x: 109, y: 702, width: 337, height: 377 },
    read: '左侧能读到 SDX2K-100 和 63 A，两个位置共用一根手柄。型号末尾的 100 和这台器件标出的 63 A 要分开读。',
    link: '对照下方总开关看联动手柄。要确认它管不管全屋，还要核对箱门标签和配电图。换一台箱子，最左边也可能是别的器件。' },
  { id: 'monitor', name: '电源保护器', bounds: { x: 455, y: 700, width: 295, height: 365 },
    crop: { x: 450, y: 694, width: 304, height: 376 },
    read: '中间能看到“电源保护器”、显示屏和设置键。220 V 是电压标记，50/60 Hz 是频率标记。',
    link: '这台设备在两室一厅简图里没有单独画出。屏幕和联网标志都不能证明有某项保护功能，要查具体产品资料。' },
  { id: 'mcb', name: '分路空开', bounds: { x: 881, y: 707, width: 176, height: 354 },
    crop: { x: 886, y: 707, width: 166, height: 178 },
    read: '右侧能读到 SDX2-63 和 C16。前者是型号，C 表示脱扣特性，16 表示额定电流 16 A。',
    link: '对应示意图中的 MCB 这一类器件。图中没有房间标签，不能由 C16 推断它一定管照明，也无法断定它管哪间房。' },
] as const;

export function PanelPhotoComparison() {
  const [local, setLocal] = useState(true);
  const [index, setIndex] = useState(0);
  const current = domesticParts[index];
  function selectLocal(i: number) {
    setLocal(true);
    setIndex(i);
    const part = domesticParts[i];
    setDiagramPart(part.id === 'monitor' ? null : part.id);
  }
  const [photoPart, setPhotoPart] = useState<PhotoPart>('main');
  const [diagramPart, setDiagramPart] = useState<PanelPart | null>('main');
  const detail = photoParts[photoPart];

  function selectPhoto(next: PhotoPart) {
    setLocal(false);
    setPhotoPart(next);
    setDiagramPart(next);
  }

  function selectDiagram(next: PanelPart) {
    setDiagramPart(next);
    if (next === 'rccb') selectPhoto('rccb');
    else if (next === 'main' || next === 'mcb') {
      if (local) selectLocal(next === 'main' ? 0 : 2);
      else setPhotoPart(next);
    }
  }

  return <>
    <div className="lab-controls photo-switcher" role="group" aria-label="选择配电箱实拍">
      <button className="button light" id="review-c16" data-review-select aria-pressed={local} onClick={() => selectLocal(2)}>国内住宅 · 读 C16</button>
      <button className="button light" aria-pressed={!local} onClick={() => selectPhoto('rccb')}>英国住宅 · 找漏保</button>
    </div>
    {local ? <>
      <figure className="panel-photo">
        <PhotoWindow photo={domestic} crop={face} alt="国内住宅配电箱局部。左侧是黑色联动手柄，中间有显示屏，右侧白色小开关标有 C16。">
          {domesticParts.map((item,i) => <button key={item.id} className="panel-photo-spot" type="button"
            style={photoOutline(item.bounds, face)} aria-label={`国内实拍 ${i+1} ${item.name}`} aria-pressed={index === i}
            onClick={() => selectLocal(i)}><span>{i+1}</span></button>)}
        </PhotoWindow>
        <figcaption>国内住宅配电箱局部，网页取景并加编号。摄影 sort · <a className="text-link" href="https://www.fengcun.top/%E7%BB%99%E5%AE%B6%E9%87%8C%E7%9A%84%E9%85%8D%E7%94%B5%E7%AE%B1%E8%A3%85%E4%B8%AA%E6%99%BA%E8%83%BD%E6%96%AD%E8%B7%AF%E5%99%A8/" target="_blank" rel="noreferrer">从零开始的创作生活</a> · <a className="text-link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
      </figure>
      <div className="lab-controls panel-photo-controls" role="group" aria-label="放大国内实拍标记">{domesticParts.map((item,i) =>
        <button type="button" key={item.id} className="button light" aria-pressed={index === i} onClick={() => selectLocal(i)}>{i+1} {item.name}</button>)}</div>
      <div className="panel-photo-reading">
        <PhotoWindow photo={domestic} crop={current.crop} alt={current.name + '面板局部放大'} />
        <div aria-live="polite"><h3>{index+1} · {current.name}</h3>
          <dl><div><dt>能从照片读到什么</dt><dd>{current.read}</dd></div>
          <div><dt>对照示意图</dt><dd>{current.link}</dd></div></dl>
        </div>
      </div>
      <p className="panel-photo-tip">照片只拍到局部，无法确认全箱漏保配置。切换到“英国住宅”查看有型号资料的 RCCB。想看国内同时具备过载、短路和漏电保护的产品，可对照<a className="text-link" href="https://www.chint.net/products/402?tp=2" target="_blank" rel="noreferrer">正泰 NBHLE-32 厂家资料</a>。原文仅作图片出处，请勿模仿拆盖或带电操作。</p>
    </> : <>
    <figure className="panel-photo">
      <PhotoWindow photo={original} crop={overview} alt="英国家用配电箱的面板实拍，从右到左可见双极总开关、两台带黄色试验按钮的漏保，以及多只标有 MCB 的小型断路器。">
        {photoPartIds.map(id => {
          const part = photoParts[id];
          return <button type="button" className="panel-photo-spot" key={id} aria-label={`照片标记 ${part.number} ${part.title}`} aria-pressed={photoPart === id} style={photoOutline(part.bounds, overview)} onClick={() => selectPhoto(id)}><span>{part.number}</span></button>;
        })}
        <span className="panel-photo-match" data-selected={photoPart === 'rccb'} style={photoOutline(secondRccb, overview)} aria-hidden="true" />
      </PhotoWindow>
      <figcaption>英国家用箱实拍，页面截取面板区域并加了标记。摄影 Evry Electrical。<a className="text-link" href={photoSource}>查看原照</a> · <a className="text-link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
    </figure>
    <div className="lab-controls panel-photo-controls" role="group" aria-label="放大实拍器件">{photoPartIds.map(id => <button type="button" className="button light" key={id} aria-pressed={photoPart === id} onClick={() => selectPhoto(id)}>{photoParts[id].number} {photoParts[id].title}</button>)}</div>
    <div className="panel-photo-reading">
      <PhotoWindow photo={original} crop={detail.crop} alt={`${detail.title}面板局部放大`} />
      <div aria-live="polite">
        <h3>{detail.title} · {detail.zone}</h3>
        <dl><div><dt>照片上看什么</dt><dd>{detail.visible}</dd></div><div><dt>示意图里对到哪</dt><dd>{detail.mapping}</dd></div></dl>
      </div>
    </div>
    <p className="panel-photo-tip">看自家配电箱时，先读外侧的回路标签和可见型号。器件的位置和颜色会变，遇到模糊的标记可记录型号请电工辨认。学认面板无需拆下保护盖、碰接线或扳动开关。 <a className="text-link" href={productSheet}>该箱型号资料</a></p>
    </>}
    <h3 className="panel-schematic-title">对照两室一厅的配电箱示意</h3>
    <PanelExperiment active={diagramPart} onSelect={selectDiagram} />
  </>;
}
