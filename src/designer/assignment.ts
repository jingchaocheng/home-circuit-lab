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

// Filter out empty and placeholder answers. Learners review the meaning themselves.
function meaningful(value = '') {
  const words = value.match(/\p{L}/gu) ?? [];
  return words.length >= 4 && new Set(words).size >= 3;
}

export function reviewAssignment(design: Design) {
  const feedback: string[] = [];
  for (const requirement of assignmentRequirements) {
    const room = assignmentRooms[requirement.room];
    const matches = design.points.filter(point => point.type === requirement.type && roomAt(point) === room);
    if (!matches.length) {
      feedback.push(`${room.name}缺少「${requirement.label}」点位。`);
    } else if (requirement.watts !== undefined && !matches.some(point => point.watts === requirement.watts)) {
      feedback.push(`核对${room.name}「${requirement.label}」的设定功率，本题给定 ${formatPower(requirement.watts)}。`);
    } else if (requirement.type === 'appliance' && !matches.some(point => point.watts === requirement.watts && /水壶/.test(point.name))) {
      feedback.push('请把厨房的 1500 W 电器命名为「电水壶」，以便和住户清单核对。');
    }
  }

  const unassigned = design.points.filter(point => point.type !== 'panel' && !point.circuit);
  if (unassigned.length) feedback.push(`还有 ${unassigned.length} 个用电点位未分配回路。`);
  const names = new Set<string>();
  for (const circuit of design.circuits) {
    const members = design.points.filter(point => point.circuit === circuit.id);
    if (!members.length) continue;
    if (/^回路\s*\d+$/.test(circuit.name) || names.has(circuit.name)) {
      feedback.push(`请给「${circuit.name}」取一个独立、能说明用途的名称。`);
    }
    names.add(circuit.name);
    const groups = new Map<string, string>();
    for (const point of members) {
      const room = roomAt(point);
      const label = (room?.name ?? '图外') + '·' + point.name;
      if (!room) feedback.push(`「${point.name}」应放在房间内，避开分界线。`);
      const group = point.type === 'light' || point.type === 'switch' ? '照明'
        : point.type === 'ac' ? '空调'
        : room === assignmentRooms.kitchen ? '厨房插座' : '普通插座';
      groups.set(group, label);
    }
    if (groups.size > 1) {
      feedback.push(`「${circuit.name}」混合了${[...groups.keys()].join('、')}。检查${[...groups.values()].join('和')}，按用途分开。本题假设只断开厨房插座时，照明和客厅插座仍可用。`);
    }
  }
  if (!meaningful(design.assignmentNotes?.reason)) feedback.push('用一句话说明分了哪两组，以及这样分的理由。');
  if (!meaningful(design.assignmentNotes?.toVerify)) feedback.push('写明要请电工核验的具体条件，如敷设环境。');
  return [...new Set(feedback)];
}
