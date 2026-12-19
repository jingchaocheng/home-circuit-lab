import { formatPower, type Design, type DeviceType, type Position } from './model';

export const assignmentRooms = {
  bedroom: { name: '卧室', x: 82, y: 48, width: 375, height: 184 },
  living: { name: '客厅', x: 82, y: 232, width: 375, height: 196 },
  kitchen: { name: '厨房', x: 457, y: 48, width: 263, height: 184 },
  entry: { name: '玄关', x: 457, y: 232, width: 263, height: 196 },
} as const;

export type AssignmentRoom = keyof typeof assignmentRooms;

export function roomAt({ x, y }: Position) {
  return Object.values(assignmentRooms).find(room => x > room.x && x < room.x + room.width && y > room.y && y < room.y + room.height);
}

type Requirement = { label: string; room: AssignmentRoom; type: DeviceType; watts?: number };
export const assignmentRequirements: readonly Requirement[] = [
  { label: '入户配电箱', room: 'entry', type: 'panel' },
  { label: '卧室灯', room: 'bedroom', type: 'light', watts: 12 },
  { label: '客厅灯', room: 'living', type: 'light', watts: 18 },
  { label: '客厅备用插座', room: 'living', type: 'socket' },
  { label: '电水壶', room: 'kitchen', type: 'appliance', watts: 1500 },
];

export function reviewAssignment(design: Design) {
  const feedback: string[] = [];
  for (const requirement of assignmentRequirements) {
    const room = assignmentRooms[requirement.room];
    const matches = design.points.filter(point => point.type === requirement.type && roomAt(point) === room);
    if (!matches.length) {
      feedback.push(`${room.name}缺少「${requirement.label}」点位。`);
    } else if (requirement.watts !== undefined && !matches.some(point => point.watts === requirement.watts)) {
      feedback.push(`核对${room.name}「${requirement.label}」的设定功率，本题给定 ${formatPower(requirement.watts)}。`);
    }
  }

  const unassigned = design.points.filter(point => point.type !== 'panel' && !point.circuit);
  if (unassigned.length) feedback.push(`还有 ${unassigned.length} 个用电点位未分配回路。`);
  const activeCircuits = new Set(design.points.map(point => point.circuit).filter(Boolean));
  if (activeCircuits.size < 2) feedback.push('本题需要至少两组有点位的回路，再试一个分组方案。');
  const defaultNames = design.circuits.filter(circuit => activeCircuits.has(circuit.id) && /^回路 \d+$/.test(circuit.name));
  if (defaultNames.length) feedback.push('给有点位的回路起一个能说明用途的名称。');
  if (!design.assignmentNotes?.reason) feedback.push('写下一个分组决定，并解释原因。');
  if (!design.assignmentNotes?.toVerify) feedback.push('列出至少一项需要电工核验的信息。');
  return feedback;
}
