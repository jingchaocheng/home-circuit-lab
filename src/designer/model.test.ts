import { describe, expect, it } from 'vitest';
import { historyReducer, makeDesign, validateDesign, type DesignHistory } from './model';

describe('旧版线路方案', () => {
  it('读取已有的版本 1 方案，包括自定义途经点和只有示意线路的点位', () => {
    const legacy = makeDesign('sample');
    legacy.points[1].waypoints = [{ x: 300, y: 200 }, { x: 200, y: 150 }];
    expect(validateDesign(JSON.parse(JSON.stringify(legacy)))).toEqual(legacy);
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
