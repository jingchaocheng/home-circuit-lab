import { useState } from 'react';
import solid from '../assets/solid-copper.jpg';
import stranded from '../assets/stranded-copper.jpg';
import cord from '../assets/cord-sheath.jpg';
import { PhotoWindow } from './PhotoWindow';

const samples = [
  {
    title: '实心导体', photo: { src: solid, width: 1280, height: 919 },
    crop: { x: 520, y: 84, width: 750, height: 420 },
    alt: '一根多芯电缆内的三处实心铜导体端面，每个端面都是一整块金属。',
    detail: '看最上方的圆形端面，里面是一整块铜。把视线移回左边，三根线芯各有自己的绝缘层，外面还有共同护套。',
    note: '这里只对照其中一芯的实心结构，整根电缆有多芯，不能把整根叫作 BV。',
    source: 'Electric_guide_3×2.5_mm.jpg', author: 'Petar Milošević', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    title: '多股导体', photo: { src: stranded, width: 706, height: 240 },
    crop: { x: 180, y: 0, width: 488, height: 240 },
    alt: '多根细铜丝一起从同一层浅色绝缘中伸出。',
    detail: '沿着细铜丝往左看，它们一起进入同一层绝缘。这里看到许多股铜丝，仍然只看到一根绝缘线芯。',
    note: '这张灯线实拍用来认“股”。BVR 也用绞合导体，单凭铜丝的数量和粗细无法确定具体型号。',
    source: 'Stripped_wire.jpg', author: 'Scott Ehardt', license: '公有领域', url: 'https://commons.wikimedia.org/wiki/File:Stripped_wire.jpg#Licensing',
  },
  {
    title: '共同护套', photo: { src: cord, width: 1278, height: 737 },
    crop: { x: 934, y: 16, width: 344, height: 218 },
    alt: '一根电源软线的白色外护套内有蓝色、棕色和黄绿双色三根绝缘线芯。',
    detail: '从左往右看，白色外层在分叉前结束，里面的三根线芯还各有绝缘。白色这一层叫护套，不能把它算成第四芯。',
    note: '这里借一根电源线观察外护套。RVV 的三芯示例也有这一层，是否属于 RVV 仍须查印字。',
    source: 'Netzkabel_hg.jpg', author: 'Hannes Grobe', license: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/',
  },
];

const labels = [
  { model: 'BV', title: '单芯硬导体', spec: '60227 IEC 01 (BV) · 450/750 V · 2.5 mm²', text: '固定布线用。这里画实心铜导体，外面一层聚氯乙烯绝缘，没有单独护套。看到 BV 还要查导体结构。' },
  { model: 'BVR', title: '单芯绞合软导体', spec: 'BVR · 450/750 V · 2.5 mm²', text: '固定布线用。多股铜丝组成一根导体，共用一层聚氯乙烯绝缘。2.5 mm² 是整根导体的标称截面积。' },
  { model: 'RVV', title: '带护套的软线', spec: '60227 IEC 53 (RVV) · 300/500 V · 3 × 1.5 mm²', text: '常见于电器电源连接。本例有三根分别绝缘的线芯，每芯 1.5 mm²，最外面再共用聚氯乙烯护套。其他规格的芯数可以不同。' },
];

function SectionDrawing({ model }: { model: string }) {
  const offsets = [[0,0],[12,0],[6,10.4],[-6,10.4],[-12,0],[-6,-10.4],[6,-10.4]];
  const multi = model === 'RVV';
  return <svg viewBox="-50 -50 100 100" aria-hidden="true">
    {multi && <><circle r="47" fill="#3e5355"/><circle r="39" fill="#efede1"/></>}
    {(multi ? ['translate(0 -19) scale(.47)','translate(-17 10) scale(.47)','translate(17 10) scale(.47)'] : ['scale(1.18)']).map((t,i) =>
      <g key={t} transform={t}>
        <circle r="34" fill={['#3a7391','#a35d43','#4d8468'][i]} />
        <circle r="22" fill="#2a3c3c" />
        {model === 'BV' ? <circle r="19" fill="#f2b673"/> :
          offsets.map(([x,y]) => <circle key={x + '-' + y} cx={x} cy={y} r="5.5" fill="#f2b673" />)}
      </g>)}
  </svg>;
}

export function WireSamples() {
  const [active, setActive] = useState(0);
  const [full, setFull] = useState(false);
  const current = samples[active];
  function selectSample(index: number) {
    setActive(index);
    setFull(false);
  }
  return <section className="case-exercise" id="wire-samples" aria-labelledby="wire-samples-title">
    <p className="section-label">实物观察 · 从铜丝看到护套</p>
    <h3 id="wire-samples-title">先数芯，再看股，最后找护套</h3>
    <p>三张实拍用来观察结构。选一张看局部，再展开全图判断它属于哪一层。</p>
    <div className="lab-controls photo-switcher" role="group" aria-label="选择线材实拍">{samples.map((sample,i) =>
      <button id={['review-solid', 'review-strands', 'review-sheath'][i]} data-review-select className="button light" aria-pressed={active === i} key={sample.title} onClick={() => selectSample(i)}>{i+1} {sample.title}</button>)}</div>
    <div className="wire-observation">
      <figure className="panel-photo">
        <PhotoWindow photo={current.photo} crop={full ? { x: 0, y: 0, ...current.photo } : current.crop} alt={current.alt} />
        <figcaption>摄影 {current.author} · <a className="text-link" href={'https://commons.wikimedia.org/wiki/File:' + current.source} target="_blank" rel="noreferrer">照片出处</a> · <a className="text-link" href={current.url} target="_blank" rel="noreferrer">{current.license}</a> · 局部取景</figcaption>
      </figure>
      <div aria-live="polite"><h4>{current.title}</h4>
        <p>{current.detail}</p><p>{current.note}</p>
        <button className="button light" onClick={() => setFull(!full)}>{full ? '返回局部' : '看整张照片'}</button>
      </div>
    </div>
    <h3>再看三种国内型号的标签</h3>
    <p>下图按教学标签画出典型截面。颜色、股数和比例只作示意，标签没有取自上面的照片。</p>
    <div className="wire-labels">{labels.map(item => <div key={item.model}>
      <SectionDrawing model={item.model} />
      <div><h4>{item.model} · {item.title}</h4><code>{item.spec}</code><p>{item.text}</p></div>
    </div>)}</div>
    <p className="experiment-note">“软”描述导体结构。能否互换还要核对用途、产品标准、端子和敷设条件。查阅
      <a className="text-link" href="https://www.cnca.gov.cn/cms_files/filemanager/953091537/attach/20233/W020200820363315915413.pdf#page=4" target="_blank" rel="noreferrer">国家认监委型号分类</a> · <a className="text-link" target="_blank" rel="noreferrer" href="https://scjgj.beijing.gov.cn/zwxx/gs/cpzlgs/201909/t20190904_265670.html">北京市市场监管局产品名称对照</a>。
    </p>
  </section>;
}
