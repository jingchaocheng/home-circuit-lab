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
  { id: 'loop', title: '灯为什么会亮', time: '10 分钟', summary: '用一块电池、一盏灯和一个开关，第一次看懂完整回路。', goal: '能沿导线经过用电器再回到电源，并指出电路在哪里断开。', Content: loop },
  { id: 'voltage', title: '电压和电流有什么不同', time: '14 分钟', summary: '调电压和电阻，验证开关断开和并联时，V 和 A 分别怎么变。', goal: '能解释为什么电源有电压时电流可以是零，也能预测并联后总电流的变化。', Content: voltage },
  { id: 'quantities', title: '功率、铭牌和度电', time: '18 分钟', summary: '读两室一厅里的示例铭牌，用功率和时间算出用电量。', goal: '能分辨额定电压、电流和输入功率，并在给定运行条件下估算用电量。', Content: quantities },
  { id: 'conductors', title: '火线、零线和地线', time: '16 分钟', summary: '区分工作和保护路径，再试试从门口和床头控制同一盏灯。', goal: '能说出 L、N、PE 各做什么，以及为什么灯灭了仍不能碰线路。', Content: conductors },
  { id: 'materials', title: '拆解一根电线，认识接线端子', time: '25 分钟', summary: '看实物辨认芯、股和护套，对比 BV、BVR、RVV，检查模拟接头。', goal: '能区分线芯和绝缘层，按端子的标尺和夹持状态检查一个接头。', Content: materials },
  { id: 'gauge', title: '线有多粗，为什么', time: '20 分钟', summary: '比较粗细、长度和电流的影响，再做一题选线判断。', goal: '能预测压降的变化，并区分可计算的条件与要补齐的现场资料。', Content: gauge },
  { id: 'panel', title: '读懂配电箱、空开和漏保', time: '29 分钟', summary: '对照国内和英国家用箱实拍，识读总开关、空开、漏保和面板参数。', goal: '能从标签与型号认识真实面板，在示意图中追踪回路并解释各类保护。', Content: panel },
  { id: 'circuits', title: '插座怎样并联，为什么会跳闸', time: '32 分钟', summary: '对照普通插座与空调专用回路，模拟跳闸并练习报修。', goal: '能说明普通插座怎样并联、怎样识读空调供电参数，以及如何描述失电范围。', Content: circuits },
  { id: 'safety', title: '遇到用电异常，先做什么', time: '15 分钟', summary: '练习识别跳闸、焦味、进水、冒烟和疑似触电时的第一步。', goal: '能区分该停用报修和该撤离求助的情况，并说出哪些操作会增加触电风险。', Content: safety },
  { id: 'practice', title: '从读懂户型到独立画图', time: '32 分钟', summary: '给两室一厅加一盏阅读灯，再换一室一厅独立画图。', goal: '能在陌生户型上布置需求点位、分组，解释一个分组决定并列出待核验信息。', Content: practice },
];
