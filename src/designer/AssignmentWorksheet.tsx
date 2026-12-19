import { useState, type FormEvent } from 'react';
import { assignmentRequirements, assignmentRooms, reviewAssignment } from './assignment';
import { deviceTypes, formatPower, maxAssignmentNoteLength, type AssignmentNotes, type Design } from './model';

export function AssignmentBrief() {
  return <section className="assignment-brief" aria-labelledby="assignment-brief-title">
    <div><h2 id="assignment-brief-title">这套房需要什么</h2>
      <p>从空户型开始。放置下列点位，为用电点位划分至少两组有点位的回路，并用名称说明各组用途。具体怎么分由你决定。</p>
      <p>完成图后写下一个分组理由和一项要请电工核对的条件，再检查作业。</p>
    </div>
    <ul>{assignmentRequirements.map(requirement => <li key={requirement.label}>
      <strong>{assignmentRooms[requirement.room].name}</strong><span>{requirement.label}{requirement.type === 'appliance' && `（选「${deviceTypes.appliance.name}」工具）`}{requirement.watts !== undefined && ` · ${formatPower(requirement.watts)}`}</span>
    </li>)}</ul>
  </section>;
}

export function AssignmentWorksheet({ design, saveNotes }: { design: Design; saveNotes: (notes: AssignmentNotes) => void }) {
  const [reviewed, setReviewed] = useState(false);
  const notes = design.assignmentNotes;
  const feedback = reviewed ? reviewAssignment(design) : [];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    saveNotes({ reason: String(data.get('reason')).trim(), toVerify: String(data.get('toVerify')).trim() });
    setReviewed(true);
  }

  return <section className="assignment-worksheet" aria-labelledby="worksheet-title">
    <h2 id="worksheet-title">检查并说明方案</h2>
    <form className="exercise-form" key={JSON.stringify(notes)} onChange={() => setReviewed(false)} onSubmit={submit}>
      <label className="control-field">我为什么这样分组？<textarea name="reason" rows={3} defaultValue={notes?.reason} maxLength={maxAssignmentNoteLength} /></label>
      <label className="control-field">还需要电工核对什么？<textarea name="toVerify" rows={3} defaultValue={notes?.toVerify} maxLength={maxAssignmentNoteLength} /></label>
      <button type="submit" className="button dark">保存说明并检查作业</button>
    </form>
    <div className="assignment-results" aria-live="polite">{reviewed && (feedback.length ? <>
      <h3>这些地方还需要补齐</h3><ul>{feedback.map(item => <li key={item}>{item}</li>)}</ul>
    </> : <>
      <h3>作业要求已齐全</h3><p>再读一遍自己的说明。别人能否从回路名称找到对应设备？能否看出你还缺哪项资料？现在可以导出草稿。检查结果只说明练习要求已满足。</p>
    </>)}</div>
  </section>;
}
