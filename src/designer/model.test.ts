import { describe, expect, it } from 'vitest';
import { assignmentRequirements, assignmentRooms, reviewAssignment } from './assignment';
import { historyReducer, makeDesign, maxAssignmentNoteLength, validateDesign, type Design, type DesignHistory } from './model';

describe('旧版线路方案', () => {
  it('读取已有的版本 1 方案，包括自定义途经点和只有示意线路的点位', () => {
    const legacy = makeDesign('sample');
    legacy.points[1].waypoints = [{ x: 300, y: 200 }, { x: 200, y: 150 }];
    expect(validateDesign(JSON.parse(JSON.stringify(legacy)))).toEqual(legacy);
  });

  it('控制关系可导入导出，非灯具或不存在的目标均被拒绝', () => {
    const draft = makeDesign('sample');
    const point = { ...draft.points[1], id: 'door', type: 'switch' as const, controls: ['light-1','light-2'] };
    draft.points.push(point);
    expect(validateDesign(draft)).toEqual(draft);
    point.controls = ['socket-1'];
    expect(validateDesign(draft)).toBeNull();
    point.controls = ['missing'];
    expect(validateDesign(draft)).toBeNull();
  });

  it('拒绝无法正确绘制的线路或缺少目标回路的点位', () => {
    const legacy = makeDesign('sample');
    legacy.points[1].waypoints = [{ x: 300, y: -1 }];
    expect(validateDesign(legacy)).toBeNull();
    legacy.points[1].waypoints = [];
    legacy.points[1].circuit = 'missing';
    expect(validateDesign(legacy)).toBeNull();
  });
});

describe('线路设计编辑记录', () => {
  it('撤销和重做走向编辑，接着编辑时清掉原有重做记录', () => {
    const original = makeDesign('sample');
    const edited = makeDesign('sample');
    edited.points[1].waypoints = [{ x: 300, y: 200 }];
    const start: DesignHistory = { past: [], present: original, future: [] };
    const saved = historyReducer(start, { type: 'replace', design: edited });
    const undone = historyReducer(saved, { type: 'undo' });
    expect(undone.present).toBe(original);
    expect(historyReducer(undone, { type: 'redo' }).present).toBe(edited);
    const blank = makeDesign('blank');
    const replaced = historyReducer(undone, { type: 'replace', design: blank });
    expect(historyReducer(replaced, { type: 'redo' }).present).toBe(blank);
  });
});

describe('一室一厅独立作业', () => {
  function completedAssignment(): Design {
    const design = makeDesign('assignment');
    design.circuits = [{ id: 'light', name: '照明', color: 0 }, { id: 'other', name: '客厅插座', color: 1 }, { id: 'kitchen', name: '厨房', color: 2 }];
    design.points = assignmentRequirements.map((requirement, index) => {
      const room = assignmentRooms[requirement.room];
      return {
        id: `point-${index}`, name: requirement.label, type: requirement.type,
        x: room.x + 50, y: room.y + 50 + index * 15,
        circuit: requirement.type === 'panel' ? '' : requirement.type === 'light' ? 'light' : requirement.type === 'appliance' ? 'kitchen' : 'other', watts: requirement.watts ?? 0,
      };
    });
    design.assignmentNotes = { reason: '照明单独归组，便于说明各点位用途。', toVerify: '请核对设备需求和管线路径。' };
    return design;
  }

  it('从空户型开始，完整草稿和说明可以导出再导入', () => {
    const blank = makeDesign('assignment');
    expect(blank.points).toHaveLength(0);
    expect(blank.circuits).toHaveLength(0);
    expect(reviewAssignment(blank)).toContain('玄关缺少「入户配电箱」点位。');

    const completed = completedAssignment();
    expect(validateDesign(JSON.parse(JSON.stringify(completed)))).toEqual(completed);
    expect(reviewAssignment(completed)).toEqual([]);
  });

  it('检查房间、题目功率、未分配点位和分组数量', () => {
    const design = completedAssignment();
    design.points[1].x = assignmentRooms.living.x;
    design.points[2].watts = 8;
    design.points[2].circuit = '';
    design.points[1].circuit = 'other';
    expect(reviewAssignment(design)).toEqual(expect.arrayContaining([
      '卧室缺少「卧室灯」点位。',
      '核对客厅「客厅灯」的设定功率，本题给定 18 W。',
      '还有 1 个用电点位未分配回路。',
      expect.stringContaining('混合了'),
    ]));
  });

  it('即使有三组也能发现厨房与客厅混组，并允许照明细分', () => {
    const draft = completedAssignment();
    draft.circuits.push({ id: 'more', name: '卧室照明', color: 3 });
    draft.points[1].circuit = 'more';
    expect(reviewAssignment(draft)).toEqual([]);
    draft.points[4].circuit = 'other';
    expect(reviewAssignment(draft).join()).toContain('普通插座、厨房插座');
    draft.points[2].circuit = 'other';
    expect(reviewAssignment(draft).join()).toContain('照明、普通插座');
  });

  it('同功率微波炉不能代表水壶，数字占位不能代表说明', () => {
    const draft = completedAssignment();
    draft.points[4].name = '微波炉';
    draft.assignmentNotes = { reason: '1', toVerify: '1111' };
    expect(reviewAssignment(draft)).toHaveLength(3);
  });

  it('拒绝超长的导入说明，但允许早先未填写说明的作业草稿', () => {
    const design = completedAssignment();
    expect(validateDesign({ ...design, assignmentNotes: undefined })).toBeTruthy();
    expect(validateDesign({ ...design, assignmentNotes: { reason: '字'.repeat(maxAssignmentNoteLength + 1), toVerify: '' } })).toBeNull();
  });
});
