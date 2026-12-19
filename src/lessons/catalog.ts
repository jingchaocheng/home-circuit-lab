import type { MDXContent } from 'mdx/types';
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
  id: string;
  title: string;
  time: string;
  summary: string;
  goal: string;
  Content: MDXContent;
};

export const lessons: readonly Lesson[] = [
  { id: 'loop', title: '灯为什么会亮', time: '8 分钟', summary: '用一块电池、一盏灯和一个开关，第一次看懂完整回路。', goal: '能沿导线经过用电器再回到电源，并指出电路在哪里断开。', Content: loop },
  { id: 'voltage', title: '电压和电流有什么不同', time: '12 分钟', summary: '调电压和电阻，验证开关断开和并联时，V 和 A 分别怎么变。', goal: '能解释为什么电源有电压时电流可以是零，也能预测并联后总电流的变化。', Content: voltage },
  { id: 'quantities', title: '功率、铭牌和度电', time: '14 分钟', summary: '读懂电器上的 V、A、W，用功率和时间算出用电量。', goal: '能从铭牌分辨额定电压、电流和输入功率，并用两个设备比较实际用电量。', Content: quantities },
  { id: 'conductors', title: '火线、零线和地线', time: '10 分钟', summary: '在图中跟踪 L、N、PE，分清正常与故障时的路径。', goal: '能说出 L、N、PE 各做什么，以及为什么灯灭了仍不能碰线路。', Content: conductors },
  { id: 'materials', title: '拆解一根电线', time: '12 分钟', summary: '对照剥线图和横截面，分清线芯、股数、绝缘与截面积。', goal: '能指出 2.5 mm² 对应图中哪一部分，读懂一条线材标识。', Content: materials },
  { id: 'gauge', title: '线有多粗，为什么', time: '12 分钟', summary: '比较粗细、距离和电流改变时的压降与损耗。', goal: '能预测三个变量的影响，并列出选线时要问电工的现场条件。', Content: gauge },
  { id: 'panel', title: '从进线读懂配电箱', time: '12 分钟', summary: '从总开关追踪各分路，识别保护器和端子排。', goal: '能读懂箱门上的回路标签，并说出每类保护在监测什么。', Content: panel },
  { id: 'circuits', title: '为什么要分路，为什么会跳闸', time: '12 分钟', summary: '比较过负荷、短路和漏电，用停电范围理解分路。', goal: '能区分三类故障，并向专业人员描述失电范围、发生时正用的电器。', Content: circuits },
  { id: 'safety', title: '遇到用电异常，先做什么', time: '12 分钟', summary: '练习识别跳闸、焦味、进水、冒烟和疑似触电时的第一步。', goal: '能区分该停用报修和该撤离求助的情况，并说出哪些操作会增加触电风险。', Content: safety },
  { id: 'practice', title: '读懂一套两室一厅的线路', time: '15 分钟', summary: '追踪户型图上的回路，在设计器里加一盏灯并验证它的归属。', goal: '能从设备追到配电箱，并解释新增点位后哪条回路的统计发生变化。', Content: practice },
];
