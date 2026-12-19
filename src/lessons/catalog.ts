import type { MDXContent } from 'mdx/types';
import type { CaseStep } from './HomeCase';
import loop from '../content/loop.mdx';
import voltage from '../content/voltage.mdx';
import quantities from '../content/quantities.mdx';
import conductors from '../content/conductors.mdx';
import materials from '../content/materials.mdx';
import gauge from '../content/gauge.mdx';
import panel from '../content/panel.mdx';
import circuits from '../content/circuits.mdx';
import safety from '../content/safety.mdx';
import practice from '../content/practice.mdx';

export type Lesson = {
  id: CaseStep;
  title: string;
  time: string;
  summary: string;
  goal: string;
  Content: MDXContent;
};

export const lessons: readonly Lesson[] = [
  { id: 'loop', title: '灯为什么会亮', time: '8 分钟', summary: '用一块电池、一盏灯和一个开关，第一次看懂完整回路。', goal: '能沿导线经过用电器再回到电源，并指出电路在哪里断开。', Content: loop },
  { id: 'voltage', title: '电压和电流有什么不同', time: '12 分钟', summary: '调电压和电阻，验证开关断开和并联时，V 和 A 分别怎么变。', goal: '能解释为什么电源有电压时电流可以是零，也能预测并联后总电流的变化。', Content: voltage },
  { id: 'quantities', title: '功率、铭牌和度电', time: '15 分钟', summary: '读两室一厅里的示例铭牌，用功率和时间算出用电量。', goal: '能分辨额定电压、电流和输入功率，并在给定运行条件下估算用电量。', Content: quantities },
  { id: 'conductors', title: '火线、零线和地线', time: '10 分钟', summary: '在图中跟踪 L、N、PE，分清正常与故障时的路径。', goal: '能说出 L、N、PE 各做什么，以及为什么灯灭了仍不能碰线路。', Content: conductors },
  { id: 'materials', title: '拆解一根电线', time: '12 分钟', summary: '对照剥线图和横截面，分清线芯、股数、绝缘与截面积。', goal: '能指出 2.5 mm² 对应图中哪一部分，读懂一条线材标识。', Content: materials },
  { id: 'gauge', title: '线有多粗，为什么', time: '16 分钟', summary: '比较粗细、长度和电流的影响，再做一题选线判断。', goal: '能预测压降的变化，并区分可计算的条件与要补齐的现场资料。', Content: gauge },
  { id: 'panel', title: '读懂配电箱、空开和漏保', time: '20 分钟', summary: '对照户型图、分路简图和箱门标签，识读空开、漏保和面板参数。', goal: '能从主卧插座找到分路编号，解释 MCB、RCCB、RCBO 各提供哪些保护。', Content: panel },
  { id: 'circuits', title: '为什么要分路，为什么会跳闸', time: '16 分钟', summary: '比较过负荷、短路和漏电，写一条让电工能用的报修说明。', goal: '能区分三类故障的原理，并在未查明原因时记录失电范围和用电情况。', Content: circuits },
  { id: 'safety', title: '遇到用电异常，先做什么', time: '12 分钟', summary: '练习识别跳闸、焦味、进水、冒烟和疑似触电时的第一步。', goal: '能区分该停用报修和该撤离求助的情况，并说出哪些操作会增加触电风险。', Content: safety },
  { id: 'practice', title: '从读懂户型到独立画图', time: '25 分钟', summary: '先读熟悉的两室一厅，再换一室一厅完成独立作业。', goal: '能在陌生户型上布置需求点位、分组，解释一个分组决定并列出待核验信息。', Content: practice },
];
