export const planSize = { width: 800, height: 480 };
export const maxPoints = 120;
export const maxCircuits = 16;
export const maxWaypoints = 20;
export const circuitColors = ['#ffcb69', '#65ddc2', '#a6aaff', '#ff91a7', '#77c7ff', '#cfe986'];
export const deviceTypes = {
  panel: { name: '配电箱', icon: 'panel', watts: 0 },
  light: { name: '灯具', icon: 'bulb', watts: 15 },
  socket: { name: '插座', icon: 'plug', watts: 0 },
  switch: { name: '墙壁开关', icon: 'toggle', watts: 0 },
  ac: { name: '空调', icon: 'ac', watts: 1200 },
  appliance: { name: '电器', icon: 'bolt', watts: 1000 },
} as const;

export type Layout = 'sample' | 'blank' | 'assignment';
export type DeviceType = keyof typeof deviceTypes;
export type Position = { x: number; y: number };
export type Point = Position & { id: string; type: DeviceType; name: string; circuit: string; watts: number; controls?: string[]; waypoints?: Position[] };
export type Circuit = { id: string; name: string; color: number };
export type AssignmentNotes = { reason: string; toVerify: string };
export const maxAssignmentNoteLength = 400;
export type Design = { version: 1; layout: Layout; points: Point[]; circuits: Circuit[]; assignmentNotes?: AssignmentNotes };
export type DesignHistory = { past: Design[]; present: Design; future: Design[] };
export type HistoryAction = { type: 'replace'; design: Design } | { type: 'undo' } | { type: 'redo' };

export function makeDesign(layout: Layout): Design {
  if (layout !== 'sample') return { version: 1, layout, circuits: [], points: [] };
  return {
    version: 1, layout,
    circuits: [
      { id: 'lighting', name: '照明回路', color: 0 },
      { id: 'socket', name: '普通插座回路', color: 1 },
      { id: 'kitchen', name: '厨房专用回路', color: 2 },
    ],
    points: [
      { id: 'panel-1', type: 'panel', name: '入户配电箱', x: 352, y: 413, circuit: '', watts: 0 },
      { id: 'light-1', type: 'light', name: '主卧灯', x: 203, y: 128, circuit: 'lighting', watts: 18 },
      { id: 'light-2', type: 'light', name: '次卧灯', x: 204, y: 340, circuit: 'lighting', watts: 15 },
      { id: 'light-3', type: 'light', name: '客厅灯', x: 503, y: 252, circuit: 'lighting', watts: 24 },
      { id: 'socket-1', type: 'socket', name: '主卧插座', x: 281, y: 190, circuit: 'socket', watts: 0 },
      { id: 'socket-2', type: 'socket', name: '客厅插座', x: 597, y: 346, circuit: 'socket', watts: 0 },
      { id: 'appliance-1', type: 'appliance', name: '厨房电器', x: 678, y: 144, circuit: 'kitchen', watts: 1200 },
    ],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value);
}

function validName(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 32;
}

function inRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function validPosition(value: unknown): value is Position & Record<string, unknown> {
  return isRecord(value) && inRange(value.x, 0, planSize.width) && inRange(value.y, 0, planSize.height);
}

export function isDeviceType(value: unknown): value is DeviceType {
  return typeof value === 'string' && Object.hasOwn(deviceTypes, value);
}

export function validateDesign(input: unknown): Design | null {
  if (!isRecord(input) || input.version !== 1 || (input.layout !== 'sample' && input.layout !== 'blank' && input.layout !== 'assignment') || !Array.isArray(input.circuits) || !Array.isArray(input.points) || input.circuits.length > maxCircuits || input.points.length > maxPoints) return null;

  const circuits: Circuit[] = [];
  const circuitIds = new Set<string>();
  for (const item of input.circuits as unknown[]) {
    if (!isRecord(item)) return null;
    const { id, name, color } = item;
    if (!validId(id) || circuitIds.has(id) || !validName(name) || !inRange(color, 0, circuitColors.length - 1) || !Number.isInteger(color)) return null;
    circuits.push({ id, name: name.trim(), color });
    circuitIds.add(id);
  }

  const points: Point[] = [];
  const pointIds = new Set<string>();
  let hasPanel = false;
  for (const item of input.points as unknown[]) {
    if (!validPosition(item)) return null;
    const { id, type, name, circuit, watts, x, y, waypoints } = item;
    if (!validId(id) || pointIds.has(id) || !isDeviceType(type) || !validName(name) || typeof circuit !== 'string' || (circuit !== '' && !circuitIds.has(circuit)) || !inRange(watts, 0, 100000)) return null;
    if (type === 'panel') {
      if (hasPanel || circuit !== '' || watts !== 0 || waypoints !== undefined) return null;
      hasPanel = true;
    }
    const point: Point = { id, type, name: name.trim(), circuit, watts, x, y };
    if (waypoints !== undefined) {
      if (!Array.isArray(waypoints) || waypoints.length > maxWaypoints || !waypoints.every(validPosition)) return null;
      if (waypoints.length) point.waypoints = waypoints.map(({ x, y }) => ({ x, y }));
    }
    if (item.controls !== undefined) {
      if (type !== 'switch' || !Array.isArray(item.controls) || item.controls.length > maxPoints || !item.controls.every(validId)) return null;
      if (item.controls.length) point.controls = [...new Set(item.controls)];
    }
    points.push(point);
    pointIds.add(id);
  }

  if (points.some(point => point.controls?.some(id => !points.some(target => target.id === id && target.type === 'light')))) return null;
  const design: Design = { version: 1, layout: input.layout, points, circuits };
  if (input.layout === 'assignment' && input.assignmentNotes !== undefined) {
    const notes = input.assignmentNotes;
    if (!isRecord(notes) || typeof notes.reason !== 'string' || typeof notes.toVerify !== 'string' || notes.reason.length > maxAssignmentNoteLength || notes.toVerify.length > maxAssignmentNoteLength) return null;
    design.assignmentNotes = { reason: notes.reason.trim(), toVerify: notes.toVerify.trim() };
  }
  return design;
}

export function historyReducer(history: DesignHistory, action: HistoryAction): DesignHistory {
  const { past, present, future } = history;
  if (action.type === 'replace') return { past: [...past.slice(-49), present], present: action.design, future: [] };
  if (action.type === 'undo' && past.length) return { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] };
  if (action.type === 'redo' && future.length) return { past: [...past, present], present: future[0], future: future.slice(1) };
  return history;
}

export function boundedPoint(x: number, y: number): Position {
  return {
    x: Math.round(Math.min(planSize.width - 18, Math.max(18, x))),
    y: Math.round(Math.min(planSize.height - 18, Math.max(18, y))),
  };
}

const wattsFormatter = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 });

export function formatPower(watts: number) {
  return `${wattsFormatter.format(watts)} W`;
}
