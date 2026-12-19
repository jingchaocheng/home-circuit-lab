import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Icon } from './icons';
import { reviewAssignment } from './designer/assignment';
import { validateDesign } from './designer/model';
import { useSkills, tasks } from './lessons/skills';
import { Designer, assignmentKey } from './designer/Designer';
import { makeDesign } from './designer/model';
import { renderPlan } from './designer/plan';
import { lessons, type Lesson } from './lessons/catalog';
import { checkpoints } from './lessons/checkpoints';
import { SourceLinks } from './lessons/LessonParts';
import { HomeCase } from './lessons/HomeCase';
import { readStorage, writeStorage } from './storage';

const reviewKey = 'home-circuit-review-v1';
function reviewList(): string[] {
  const raw = readStorage(reviewKey);
  return Array.isArray(raw) ? raw.filter(item => typeof item === 'string') : [];
}
function jumpTo(id: string) {
  const element = document.getElementById(id);
  if (element?.hasAttribute('data-review-select')) element.click();
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: 'start' });
}
const progressKey = 'home-circuit-lab-lessons-v2';
const legacyProgressKey = 'home-circuit-lab-lessons-v1';
const nav = [ ['home', '首页'], ['learn', '学习教程'], ['designer', '线路设计器'] ] as const;
const titleByPage = { home: '家庭电路学习与设计', learn: '学习教程', designer: '家庭线路设计器' };

function subscribeToHash(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

function hashPage() {
  return window.location.hash.slice(1);
}

function Brand({ footer = false }: { footer?: boolean }) {
  return <a className={`brand${footer ? ' footer-brand' : ''}`} href="#home" aria-label={footer ? undefined : '电路研习所首页'}><Icon className="brand-icon" name="branch" /><span>电路研习所</span></a>;
}

function Header({ current }: { current: (typeof nav)[number][0] }) {
  return <header className="site-header"><div className="shell header-inner">
    <Brand />
    <nav className="main-nav" aria-label="主要导航">{nav.map(([key, label]) => <a key={key} href={`#${key}`} aria-current={key === current ? 'page' : undefined}>{label}</a>)}</nav>
  </div></header>;
}

function Footer() {
  return <footer className="site-footer"><div className="shell footer-inner"><Brand footer /><p className="footer-note">实际电气设计与施工请交由专业人员。</p><a className="text-link" href="#lesson-safety">家庭用电安全</a></div></footer>;
}

function lessonNumber(lesson: Lesson) {
  return String(lessons.indexOf(lesson) + 1).padStart(2, '0');
}

function CourseList({ completed, items }: { completed: ReadonlySet<string>; items: readonly Lesson[] }) {
  return <ul className="course-list">{items.map(lesson => {
    const done = completed.has(lesson.id);
    return <li key={lesson.id}><a className="course-row" href={`#lesson-${lesson.id}`}>
      <span className="index-number" aria-label={`第 ${Number(lessonNumber(lesson))} 课`}>{lessonNumber(lesson)}</span>
      <span className="course-row-title">{lesson.title}</span><span className="course-summary">{lesson.summary}</span>
      <span className="course-meta">{done && <Icon name="check" />}{done ? '已通过' : lesson.time}</span>
    </a></li>;
  })}</ul>;
}

function Hero() {
  const diagram = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (diagram.current) renderPlan(diagram.current, { ...makeDesign('sample'), hero: true, paper: true });
  }, []);
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-copy">
      <p className="hero-kicker">家庭电路入门</p>
      <h1 id="hero-title">从一盏灯，<br />读懂家里的电</h1>
      <p className="hero-intro">用同一套两室一厅学读图、认线和理解跳闸，最后换一套户型，独立画一份用电需求草图。</p>
      <div className="hero-actions"><a className="button dark" href="#lesson-loop">开始第一课</a><a className="text-link" href="#learn">查看课程目录</a></div>
    </div>
    <figure className="hero-diagram">
      <div className="diagram-head"><strong>住宅分路示意</strong><span>两室一厅</span></div>
      <canvas ref={diagram} width={800} height={480} role="img" aria-label="两室一厅户型示意图，用不同颜色标识照明、插座和专用回路" />
      <figcaption><span><i className="legend-line lighting" />照明</span><span><i className="legend-line socket" />普通插座</span><span><i className="legend-line dedicated" />厨房专用</span></figcaption>
    </figure>
  </section>;
}

function Home({ completed }: { completed: ReadonlySet<string> }) {
  return <div className="shell home-shell">
    <Hero />
    <section className="index-section course-section" aria-labelledby="home-courses-title">
      <div className="index-heading"><h2 id="home-courses-title">先学这四课</h2><p>做完实验，再用自测检查理解。</p><a className="text-link" href="#learn">全部 {lessons.length} 节课</a></div>
      <CourseList completed={completed} items={lessons.slice(0, 4)} />
    </section>
    <section className="practice-callout"><Icon className="callout-icon" name="layout" /><div><h2>试画一套家庭线路</h2><p>在示例户型上标出灯具、插座和配电箱，再划分回路。</p></div><a className="button light" href="#designer">打开线路设计器</a></section>
  </div>;
}

const courseGroups = [
  { title: '电路基础', description: '从闭合回路、电压和电流，学到功率、度电和三种导体。', items: lessons.slice(0, 4) },
  { title: '家里的线和配电箱', description: '学会看电线标签、理解选线和箱内主要器件。', items: lessons.slice(4, 7) },
  { title: '报修与独立作业', description: '练习报修与安全判断，最后换一套户型独立画图。', items: lessons.slice(7) },
];

function Learn({ completed, legacy }: { completed: ReadonlySet<string>; legacy: ReadonlySet<string> }) {
  const skills = useSkills();
  const assignment = validateDesign(readStorage(assignmentKey));
  const finished = assignment?.layout === 'assignment' && !reviewAssignment(assignment).length;
  const retry = reviewList();
  const next = lessons.find(lesson => !completed.has(lesson.id));
  const pendingLegacy = [...legacy].filter(id => !completed.has(id)).length;
  return <div className="shell inner-view curriculum-view">
    <div className="page-heading"><h1>家庭电路课程</h1><p>十节课共用一套两室一厅案例。最后换一室一厅，检验能否独立画图。</p><div className="progress-line"><progress max={lessons.length} value={completed.size} aria-label="通过自测的课程数" /><span>已通过自测 {completed.size} / {lessons.length} 节</span></div>
      <div className="course-tasks">
        <details><summary>独立练习 {skills.size} / {lessons.length} 项</summary>
          {lessons.map(lesson => <a key={lesson.id} className="text-link" href={'#lesson-' + lesson.id}>{skills.has(lesson.id) ? '✓' : lessonNumber(lesson)}　{tasks[lesson.id]}</a>)}
        </details>
        <a className="text-link" href="#assignment">一室一厅草图 · {finished ? '分组检查通过' : assignment?.points.length ? '待补齐' : '未开始'}</a>
      </div>
      {retry.length > 0 && <details className="review-list"><summary>错题回顾 · {retry.length} 题待重试</summary>
        {lessons.map(item => checkpoints[item.id].map((question,i) => retry.includes(item.id + '-' + i) &&
          <a key={item.id + i} className="text-link" href={`#lesson-${item.id}/q${i}`}>{lessonNumber(item)}　{question.question}</a>))}
      </details>}
      {pendingLegacy > 0 && <p className="legacy-progress">旧版已完成 {legacy.size} 节，其中 {pendingLegacy} 节还未通过新版自测。</p>}
      <div className="learn-actions"><a className="button dark" href={next ? `#lesson-${next.id}` : '#lesson-practice'}>{next ? completed.size ? `继续学习 · ${next.title}` : '开始第 1 课 · 灯为什么会亮' : '再做一次户型练习'}</a><a className="button light" href="#lesson-safety">查看用电安全课</a></div>
    </div>
    {courseGroups.map(group => <section className="index-section learning-group" key={group.title}><div className="index-heading"><h2>{group.title}</h2><p>{group.description}</p></div><CourseList completed={completed} items={group.items} /></section>)}
    <details className="reference-box"><summary>参考规范与教材</summary><p>住宅配电部分以中国大陆住宅为背景。</p><SourceLinks className="source-links" /></details>
  </div>;
}

function LessonQuiz({ lesson, done, markDone }: { lesson: Lesson; done: boolean; markDone: (id: string) => boolean }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const questions = checkpoints[lesson.id];
  const allCorrect = questions.every(({ correct }, index) => answers[index] === correct);
  const [returnIndex, setReturnIndex] = useState<number>();

  function answerQuestion(index: number, option: number) {
    const next = { ...answers, [index]: option };
    setAnswers(next);
    const pending = new Set(reviewList());
    const key = lesson.id + '-' + index;
    if (option === questions[index].correct) pending.delete(key);
    else pending.add(key);
    writeStorage(reviewKey, [...pending]);
    if (returnIndex === index) setReturnIndex(undefined);
    if (questions.every(({ correct }, question) => next[question] === correct)) setSaveFailed(!markDone(lesson.id));
  }

  return <section className="lesson-quiz">
    <h2>用新情境检查理解</h2><p>每题选一个答案。全部答对会记为通过自测。</p>
    {questions.map(({ question, choices, correct, feedback }, index) => {
      const answer = answers[index];
      return <fieldset tabIndex={-1} id={`q${index}`} className="quiz-item" key={question}><legend>{index + 1}. {question}</legend>
        <div className="quiz-options">{choices.map((choice, option) => <button type="button" className={`button light${answer === option ? (answer === correct ? ' answer-correct' : ' answer-retry') : ''}`} aria-pressed={answer === option} key={choice} onClick={() => answerQuestion(index, option)}>{choice}</button>)}</div>
        <div aria-live="polite">{answer !== undefined && <p className={`quiz-feedback ${answer === correct ? 'correct' : 'retry'}`}>{answer === correct ? '答对了。' : '再想一步。'}{feedback[answer]}</p>}</div>
        {answer !== undefined && answer !== correct && <button type="button" className="text-link revisit" onClick={() => {
          setReturnIndex(index);
          jumpTo(questions[index].reviewTarget ?? 'lesson-experiment');
        }}>回看相关内容 ↑</button>}
      </fieldset>;
    })}
    <div className="quiz-summary" aria-live="polite">{allCorrect ? `本节自测通过。${saveFailed ? ' 浏览器暂时无法保存进度。' : ''}` : done ? '此前已通过本节自测。' : ''}</div>
    {returnIndex !== undefined && <button className="button dark return-question" onClick={() => { jumpTo('q' + returnIndex); setReturnIndex(undefined); }}>回到第 {returnIndex + 1} 题 ↓</button>}
  </section>;
}

function LessonPage({ lesson, completed, markDone }: { lesson: Lesson; completed: ReadonlySet<string>; markDone: (id: string) => boolean }) {
  const number = lessons.indexOf(lesson) + 1;
  const previous = lessons[number - 2];
  const next = lessons[number];
  const { Content } = lesson;
  const index = <nav aria-label="课程目录">{lessons.map(item => <a href={`#lesson-${item.id}`} key={item.id} aria-current={item === lesson ? 'page' : undefined}><span className="lesson-number">{completed.has(item.id) ? <Icon name="check" /> : lessonNumber(item)}</span>{item.title}</a>)}</nav>;
  return <div className="shell inner-view lesson-view">
    <div className="breadcrumb"><a href="#learn">学习教程</a><span aria-hidden="true">/</span><span>第 {number} 课</span></div>
    <div className="lesson-layout">
      <aside className="lesson-sidebar"><div className="lesson-index-wide"><h2>课程目录</h2>{index}</div><details className="lesson-index-compact"><summary>课程目录 <span>{number} / {lessons.length}</span></summary>{index}</details></aside>
      <article className="lesson-article min-w-0">
        <header className="lesson-header"><p className="lesson-timing">预计 {lesson.time}</p><h1>{lesson.title}</h1><p>{lesson.summary}</p></header>
        <div className="lesson-goal"><strong>学习目标</strong><p>{lesson.goal}</p></div>
        <HomeCase step={lesson.id} />
        {lesson.id === 'circuits' && <nav aria-label="本课小节" className="lab-controls">{['插座分支','主卧空调','跳闸与报修'].map((name,i) => <button className="button light" key={name} onClick={() => jumpTo(['outlets','cooling','faults'][i])}>{i+1}　{name}</button>)}</nav>}
        <Content />
        <LessonQuiz lesson={lesson} done={completed.has(lesson.id)} markDone={markDone} />
        <div className="lesson-end"><a className="text-link" href={previous ? `#lesson-${previous.id}` : '#learn'}>{previous ? `上一课 · ${previous.title}` : '返回课程目录'}</a><a className="button dark" href={next ? `#lesson-${next.id}` : '#assignment'}>{next ? `下一课 · ${next.title}` : '开始独立作业'}</a></div>
      </article>
    </div>
  </div>;
}

export function App() {
  const hash = useSyncExternalStore(subscribeToHash, hashPage);
  const [route, question] = hash.split('/');
  const guided = route === 'guided';
  const lesson = lessons.find(item => route === `lesson-${item.id}`);
  const assignment = hash === 'assignment';
  const page = lesson || hash === 'learn' ? 'learn' : hash === 'designer' || assignment || guided ? 'designer' : 'home';
  const [completed, setCompleted] = useState(() => {
    const saved = readStorage(progressKey);
    return new Set<string>(Array.isArray(saved) ? saved.filter(id => lessons.some(item => item.id === id)) : []);
  });
  const [legacy] = useState(() => {
    const saved = readStorage(legacyProgressKey);
    return new Set<string>(Array.isArray(saved) ? saved.filter(id => lessons.some(item => item.id === id)) : []);
  });
  const content = useRef<HTMLElement>(null);
  useEffect(() => {
    document.title = `${lesson?.title ?? (guided ? '主卧带练' : assignment ? '一室一厅独立作业' : titleByPage[page])} · 电路研习所`;
    if (lesson && question && /^q\d+$/.test(question)) jumpTo(question);
    else window.scrollTo(0, 0);
  }, [assignment, guided, lesson, page, question]);

  function markDone(id: string) {
    const updated = new Set([...completed, id]);
    setCompleted(updated);
    return writeStorage(progressKey, [...updated]);
  }

  return <>
    <a className="skip-link" href="#content" onClick={event => { event.preventDefault(); content.current?.focus(); }}>跳至正文</a>
    <Header current={page} />
    <main id="content" ref={content} tabIndex={-1}>
      {page === 'home' && <Home completed={completed} />}
      {page === 'learn' && (lesson ? <LessonPage key={lesson.id} lesson={lesson} completed={completed} markDone={markDone} /> : <Learn completed={completed} legacy={legacy} />)}
      <Designer guided={guided} hidden={page !== 'designer'} assignment={assignment} />
    </main>
    <Footer />
  </>;
}
