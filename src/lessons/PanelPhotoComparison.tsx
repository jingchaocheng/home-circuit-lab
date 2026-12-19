import { useState, type ReactNode } from 'react';
import panelImage from '../assets/residential-distribution-board.jpg';
import { PanelExperiment, type PanelPart } from './Experiments';

type Crop = { x: number; y: number; width: number; height: number };
const original = { width: 1721, height: 1300 };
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

function percent(value: number, total: number) {
  return `${value / total * 100}%`;
}

function PhotoWindow({ crop, alt, children }: { crop: Crop; alt: string; children?: ReactNode }) {
  return <div className="panel-photo-window" style={{ aspectRatio: `${crop.width} / ${crop.height}` }}>
    <img src={panelImage} alt={alt} width={original.width} height={original.height} style={{
      left: percent(-crop.x, crop.width), top: percent(-crop.y, crop.height), width: percent(original.width, crop.width),
    }} />
    {children}
  </div>;
}

function photoOutline(bounds: Crop) {
  return { left: percent(bounds.x - overview.x, overview.width), top: percent(bounds.y - overview.y, overview.height), width: percent(bounds.width, overview.width), height: percent(bounds.height, overview.height) };
}

export function PanelPhotoComparison() {
  const [photoPart, setPhotoPart] = useState<PhotoPart>('main');
  const [diagramPart, setDiagramPart] = useState<PanelPart>('main');
  const detail = photoParts[photoPart];

  function selectPhoto(next: PhotoPart) {
    setPhotoPart(next);
    setDiagramPart(next);
  }

  function selectDiagram(next: PanelPart) {
    setDiagramPart(next);
    if (next === 'main' || next === 'mcb' || next === 'rccb') setPhotoPart(next);
  }

  return <>
    <figure className="panel-photo">
      <PhotoWindow crop={overview} alt="英国家用配电箱的面板实拍，从右到左可见双极总开关、两台带黄色试验按钮的漏保，以及多只标有 MCB 的小型断路器。">
        {photoPartIds.map(id => {
          const part = photoParts[id];
          return <button type="button" className="panel-photo-spot" key={id} aria-label={`照片标记 ${part.number} ${part.title}`} aria-pressed={photoPart === id} style={photoOutline(part.bounds)} onClick={() => selectPhoto(id)}><span>{part.number}</span></button>;
        })}
        <span className="panel-photo-match" data-selected={photoPart === 'rccb'} style={photoOutline(secondRccb)} aria-hidden="true" />
      </PhotoWindow>
      <figcaption>英国家用箱实拍，页面截取面板区域并加了标记。摄影 Evry Electrical。<a className="text-link" href={photoSource}>查看原照</a> · <a className="text-link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
    </figure>
    <div className="lab-controls panel-photo-controls" role="group" aria-label="放大实拍器件">{photoPartIds.map(id => <button type="button" className="button light" key={id} aria-pressed={photoPart === id} onClick={() => selectPhoto(id)}>{photoParts[id].number} {photoParts[id].title}</button>)}</div>
    <div className="panel-photo-reading">
      <PhotoWindow crop={detail.crop} alt={`${detail.title}面板局部放大`} />
      <div aria-live="polite">
        <h3>{detail.title} · {detail.zone}</h3>
        <dl><div><dt>照片上看什么</dt><dd>{detail.visible}</dd></div><div><dt>示意图里对到哪</dt><dd>{detail.mapping}</dd></div></dl>
      </div>
    </div>
    <p className="panel-photo-tip">看自家配电箱时，先读外侧的回路标签和可见型号。器件的位置和颜色会变，遇到模糊的标记可记录型号请电工辨认。学认面板无需拆下保护盖、碰接线或扳动开关。 <a className="text-link" href={productSheet}>该箱型号资料</a></p>
    <h3 className="panel-schematic-title">对照两室一厅的配电箱示意</h3>
    <PanelExperiment active={diagramPart} onSelect={selectDiagram} />
  </>;
}
