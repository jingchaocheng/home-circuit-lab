import { useSyncExternalStore } from 'react';
import { readStorage, writeStorage } from '../storage';
import type { CaseStep } from './HomeCase';

export const tasks: Record<CaseStep, string> = {
  loop: '识别完整通路', voltage: '计算支路电流', quantities: '换算度电', conductors: '模拟两地控灯',
  materials: '找出接头缺陷', gauge: '核对三个电流', panel: '计算剩余电流', circuits: '判断分路归属',
  safety: '判断五种异常', practice: '给主卧增设阅读灯',
};
const key = 'home-circuit-skills-v1';
const saved = readStorage(key);
let skills = new Set<CaseStep>(Array.isArray(saved) ? saved.filter(id => typeof id === 'string' && Object.hasOwn(tasks, id)) : []);
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function useSkills() { return useSyncExternalStore(subscribe, () => skills); }
export function recordSkill(id: CaseStep) {
  if (skills.has(id)) return;
  skills = new Set([...skills, id]);
  writeStorage(key, [...skills]);
  listeners.forEach(listener => listener());
}
