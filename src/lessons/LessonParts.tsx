import type { ReactNode } from 'react';

const sources = [
  { label: 'Ohmwork · 互动电路学堂', url: 'https://github.com/linjiejim/ohmwork' },
  { label: 'GB 55038-2025《住宅项目规范》', url: 'https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2025/art_66adac27fa2144bb86f98fe4c297efd6.html' },
  { label: 'GB 55024-2022《建筑电气与智能化通用规范》', url: 'https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_765632.html' },
  { label: 'GB/T 5023.3-2008 · 固定布线用无护套电缆', url: 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=F2AF755C9D7E952FD0F4FBFC67B5B7F6' },
  { label: 'OpenStax · 简单电路', url: 'https://openstax.org/books/physics/pages/19-2-series-circuits' },
  { label: 'OpenStax · 电功率', url: 'https://openstax.org/books/physics/pages/19-4-electric-power' },
  { label: 'IEC 60228:2023 · 绝缘电缆的导体', url: 'https://webstore.iec.ch/en/publication/71891' },
  { label: '施耐德电气 · 选线方法与条件', url: 'https://www.electrical-installation.org/enwiki/Conductor_sizing%3A_methodology_and_definition' },
  { label: '施耐德电气 · 剩余电流保护原理', url: 'https://www.se.com/au/en/faqs/FAQ000210095/' },
  { label: '北京市应急管理局 · 安全用电', url: 'https://yjglj.beijing.gov.cn/art/2018/5/16/art_2472_441228.html' },
  { label: 'OpenStax · 欧姆定律与简单电路', url: 'https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits' },
  { label: 'OpenStax · 并联电路', url: 'https://openstax.org/books/physics/pages/19-3-parallel-circuits' },
  { label: 'Fluke · 功率因数', url: 'https://www.fluke.com/en-us/learn/blog/power-quality/power-factor-formula' },
  { label: '北京市市场监督管理局 · 家庭用电安全', url: 'https://scjgj.beijing.gov.cn/zwxx/scjgdt/202602/t20260211_4507681.html' },
  { label: '国家卫生健康委 · 触电与火灾应对', url: 'https://www.nhc.gov.cn/cms-search/downFiles/0114910a07bd4f71a68d1b22b4b6148f.pdf#page=53' },
  { label: '江苏消防 · 居家电气火灾预防', url: 'https://js.119.gov.cn/202311/35463ade55aa4cb185f79be3182b26de_c_3b534e7bb0db4cf8b867.html' },
  { label: 'OSHA · 触电伤害的影响因素', url: 'https://www.osha.gov/sites/default/files/2022-01/Electrical%20Hazards%20in%20Construction%20Student%20Workbook.pdf#page=6' },
  { label: 'ABB · 保护器件与面板标记示例', url: 'https://library.e.abb.com/public/4ab8d7385ed246588e494f75063ea849/ABB_basic_Product_brochure_EN.pdf#page=10' },
  { label: 'ABB · RCBO 的保护功能与测试按钮', url: 'https://new.abb.com/low-voltage/products/system-pro-m/residual-current-devices/rcbo/ds202cr' },
  { label: 'MIT · 电池、负载与闭合回路', url: 'https://learn.illuminations.mit.edu/chapter/electronics' },
  { label: 'Purdue · 电池与小电机模型', url: 'https://www.purdue.edu/hardware-store-science/wp-content/uploads/2021/08/21-Electromagnets-and-Motors_Module-Overview.pdf' },
  { label: '国家发展改革委 · 供电营业规则', url: 'https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=20347' },
  { label: 'WAGO · 221 系列端子操作说明', url: 'https://www.wago.com/us/221-handling-instructions' },
  { label: 'WAGO · 221-412 双孔端子资料', url: 'https://www.wago.com/us/wire-splicing-connectors/compact-splicing-connector/p/221-412' },
  { label: '青岛市住房城乡建设局 · 绝缘导线接头的验收要求', url: 'https://www.qingdao.gov.cn/zwgk/xxgk/cxjs/gkml/gwfg/202010/t20201018_449041.shtml' },
  { label: '深圳市住房建设局 · 插座分支与接线质量指引', url: 'https://zjj.sz.gov.cn/attachment/1/1610/1610609/8264429.pdf#page=96' },
  { label: '应急管理部 · 家庭用电安全基本知识', url: 'https://www.mem.gov.cn/kp/shaq/201904/t20190403_365937.shtml' },
  { label: '美的 · 案例挂机的技术参数表', url: 'https://assets.midea.com/ImageStore/186043/instructions/927f7575d0e768b8e5f2091995fd624b.pdf#page=13' },
  { label: '美的 · 案例挂机的专用电源要求', url: 'https://assets.midea.com/ImageStore/186043/instructions/927f7575d0e768b8e5f2091995fd624b.pdf#page=22' },
  { label: '天津市住宅设计标准 · 套内供电分路示例', url: 'https://zfcxjs.tj.gov.cn/sylm/gabsycs/xxbzgfgh/202407/W020240806366449720769.pdf#page=47' },
  { label: '美的 · 多联机的供电方式示例', url: 'https://assets.midea.com/ImageStore/192367/instructions/aff8a752768ce42c57440f50e322b17c.pdf#page=18' },
  { label: '住宅项目规范 · 第 7.4 节与条文说明', url: 'https://gf.cabr-fire.com/article-70107.htm' },
];

export function SourceLinks({ sourceIds, className }: { sourceIds?: number[]; className: string }) {
  const entries = sourceIds ? sourceIds.map(id => sources[id]).filter(Boolean) : sources;
  return <div className={className}>{entries.map(source => (
    <a className="text-link" key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
  ))}</div>;
}

export function Experiment({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <section className="lesson-experiment" id="lesson-experiment" tabIndex={-1}>
    <div className="experiment-heading"><span className="section-label">动手实验</span><h2>{title}</h2><p>{description}</p></div>
    {children}
  </section>;
}

export function Notes({ title, sourceIds, children, id }: { title: string; id?: string; sourceIds?: number[]; children: ReactNode }) {
  return <section className="lesson-notes" id={id} tabIndex={id ? -1 : undefined}><h2>{title}</h2><div className="lesson-copy">{children}</div>{sourceIds && <SourceLinks sourceIds={sourceIds} className="lesson-source" />}</section>;
}

export function TryIt({ steps }: { steps: string[] }) {
  return <div className="try-it"><h3>按顺序试一遍</h3><ol>{steps.map(step => <li key={step}>{step}</li>)}</ol></div>;
}
