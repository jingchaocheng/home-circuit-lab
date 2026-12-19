import { circuitColors, deviceTypes, planSize, type Circuit, type Layout, type Point } from './model';
import { assignmentRooms } from './assignment';

const iconPaths = {
  bolt: 'M13 2 4.5 13H11l-1 9 9.5-12H13l1-8Z',
  book: 'M12 5v15M12 5C9 3 5 3 2.5 4v15c3-1 6-1 9.5 1 3.5-2 6.5-2 9.5-1V4C19 3 15 3 12 5Z',
  layout: 'M3 3h18v18H3ZM3 10h18M10 10v11m6-11v5h5',
  wire: 'M3 6h6a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h9m0-3v6m2-4 3-2m-3 4 3 2M3 3v6',
  gauge: 'M4 18a8 8 0 1 1 16 0Zm8-2 4-5M7 13l1 1m8 1 1-1M12 8v2',
  panel: 'M4 3h16v18H4Zm3 4h10v7H7Zm3 0v7m4-7v7m-6 4h2m4 0h2',
  branch: 'M7 6v12m0-6h7a4 4 0 0 0 4-4V6M5 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0m0 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  bulb: 'M9 18h6m-5 3h4M8.5 15c0-2-3-2-3-6a6.5 6.5 0 0 1 13 0c0 4-3 4-3 6M9 15h6',
  plug: 'M7 4v5m10-5v5M5 9h14v2a7 7 0 0 1-14 0Zm7 9v3',
  toggle: 'M7.5 6h9a5.5 5.5 0 0 1 0 11h-9a5.5 5.5 0 0 1 0-11Zm2.5 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  ac: 'M3 4h18v10H3Zm3 7h12m-8 6c0 1-1 2-2 2m5-2v4m3-4c0 1 1 2 2 2',
  'chevron-right': 'm9 5 7 7-7 7',
  upload: 'M12 16V3m-4 4 4-4 4 4M4 13v7h16v-7',
  download: 'M12 3v13m-4-4 4 4 4-4M4 16v4h16v-4',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  undo: 'M9 5 4 10l5 5m-5-5h9a6 6 0 0 1 6 6v3',
  redo: 'm15 5 5 5-5 5m5-5h-9a6 6 0 0 0-6 6v3',
  plus: 'M12 5v14M5 12h14',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.1',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  check: 'm5 12 4 4L19 6',
  trash: 'M4 6h16m-11 0V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7'
};

export type IconName = keyof typeof iconPaths;

export function paintIcon(ctx: CanvasRenderingContext2D, name: IconName, size: number, color: string, x = 0, y = 0, width = 1.75) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(iconPaths[name]));
  ctx.restore();
}

type CanvasPoint = [number, number];

export function pathLine(ctx: CanvasRenderingContext2D, points: CanvasPoint[]) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.stroke();
}

const printCircuitColors = ['#a53b28', '#22674f', '#435d91', '#8b395d', '#1f6372', '#5e6f29'];

function drawGrid(ctx: CanvasRenderingContext2D, faint: boolean, paper: boolean) {
  ctx.lineWidth = 1;
  ctx.strokeStyle = paper ? '#496a551f' : faint ? '#55738f22' : '#4264812a';
  for (let x = 0; x <= planSize.width; x += 20) pathLine(ctx, [[x + 0.5, 0], [x + 0.5, planSize.height]]);
  for (let y = 0; y <= planSize.height; y += 20) pathLine(ctx, [[0, y + 0.5], [planSize.width, y + 0.5]]);
  ctx.strokeStyle = paper ? '#496a5533' : '#56728b35';
  for (let x = 40; x < planSize.width; x += 80) {
    for (let y = 40; y < planSize.height; y += 80) {
      pathLine(ctx, [[x - 3, y], [x + 3, y]]);
      pathLine(ctx, [[x, y - 3], [x, y + 3]]);
    }
  }
}

function drawFurniture(ctx: CanvasRenderingContext2D, paper: boolean) {
  ctx.strokeStyle = paper ? '#5d766e80' : '#6488a36b';
  ctx.fillStyle = paper ? '#becdc259' : '#6997b313';
  ctx.lineWidth = 1.8;
  const rect = (x: number, y: number, w: number, h: number, r = 4) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
    ctx.stroke();
  };
  for (const [x, y] of [[110, 70], [110, 273]]) {
    rect(x, y, 78, 107);
    rect(x + 8, y + 8, 28, 21);
    rect(x + 42, y + 8, 28, 21);
    pathLine(ctx, [[x, y + 38], [x + 78, y + 38]]);
    rect(x + 85, y, 24, 24);
  }
  rect(462, 278, 91, 47, 9);
  rect(584, 218, 76, 31);
  rect(624, 248, 36, 82);
  pathLine(ctx, [[591, 228], [650, 228], [650, 320]]);
  rect(407, 240, 13, 91);
  rect(494, 55, 213, 29);
  rect(679, 84, 28, 51);
  rect(519, 60, 38, 17);
  for (const [x, y] of [[631, 64], [649, 64], [631, 75], [649, 75]]) {
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(340, 60, 46, 65);
  rect(396, 60, 34, 18);
  ctx.beginPath();
  ctx.ellipse(413, 90, 13, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawApartment(ctx: CanvasRenderingContext2D, paper: boolean) {
  ctx.fillStyle = paper ? '#fffef947' : '#22425b50';
  ctx.fillRect(73, 38, 654, 399);
  ctx.fillStyle = paper ? '#4e7d6220' : '#477b9621';
  ctx.fillRect(75, 40, 240, 184);
  ctx.fillRect(75, 230, 240, 204);
  ctx.fillRect(320, 40, 141, 114);
  ctx.fillRect(468, 40, 255, 114);
  drawFurniture(ctx, paper);

  const walls: CanvasPoint[][] = [
    [[73, 38], [727, 38], [727, 437], [403, 437]], [[330, 437], [73, 437], [73, 38]],
    [[315, 38], [315, 163]], [[315, 217], [315, 287]], [[315, 341], [315, 437]], [[73, 225], [315, 225]],
    [[315, 156], [353, 156]], [[409, 156], [490, 156]], [[545, 156], [727, 156]], [[464, 38], [464, 156]]
  ];
  ctx.strokeStyle = paper ? '#41594e' : '#7da1ba';
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';
  walls.forEach(wall => pathLine(ctx, wall));
  ctx.strokeStyle = paper ? '#758b7b' : '#b0d3e3';
  ctx.lineWidth = 1;
  walls.forEach(wall => pathLine(ctx, wall));

  ctx.strokeStyle = paper ? '#466657bb' : '#6c9bb8a5';
  const doors = [[315, 163, 51, Math.PI / 2, Math.PI, Math.PI], [315, 287, 51, Math.PI / 2, Math.PI, Math.PI], [353, 156, 56, -Math.PI / 2, 0, -Math.PI / 2], [490, 156, 55, -Math.PI / 2, 0, -Math.PI / 2], [403, 437, 71, Math.PI, 1.5 * Math.PI, 1.5 * Math.PI]];
  doors.forEach(([x, y, r, a, b, leaf]) => {
    pathLine(ctx, [[x, y], [x + r * Math.cos(leaf), y + r * Math.sin(leaf)]]);
    ctx.beginPath();
    ctx.arc(x, y, r, a, b);
    ctx.stroke();
  });
  ctx.strokeStyle = paper ? '#527d70' : '#75b8d4';
  ctx.lineWidth = 1.3;
  for (const [x, y, length, vertical] of [[75, 82, 100, true], [75, 274, 105, true], [727, 220, 122, true], [495, 437, 143, false]] as const) {
    pathLine(ctx, vertical ? [[x - 5, y], [x - 5, y + length]] : [[x, y + 5], [x + length, y + 5]]);
    pathLine(ctx, vertical ? [[x + 4, y], [x + 4, y + length]] : [[x, y - 4], [x + length, y - 4]]);
  }

  ctx.fillStyle = paper ? '#2d493c' : '#b9d1e1';
  ctx.font = '500 18px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  for (const [name, x, y] of [['主卧', 216, 112], ['次卧', 225, 320], ['卫生间', 401, 138], ['厨房', 601, 119], ['客厅', 529, 230]] as const) ctx.fillText(name, x, y);
  ctx.fillStyle = paper ? '#41594e' : '#8db0c8';
  ctx.font = '500 14px "Microsoft YaHei", sans-serif';
  ctx.fillText('入户', 368, 461);
}

function drawAssignmentApartment(ctx: CanvasRenderingContext2D) {
  const { bedroom, living, kitchen, entry } = assignmentRooms;
  for (const [room, color] of [[bedroom, '#233e4b'], [living, '#233944'], [kitchen, '#294345'], [entry, '#263844']] as const) {
    ctx.fillStyle = color;
    ctx.fillRect(room.x, room.y, room.width, room.height);
    ctx.fillStyle = '#d5e3e6';
    ctx.textAlign = 'left';
    ctx.font = '600 20px "Microsoft YaHei", sans-serif';
    ctx.fillText(room.name, room.x + 22, room.y + 34);
  }

  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#91adbc';
  ctx.lineWidth = 5;
  const walls: CanvasPoint[][] = [
    [[579, 428], [82, 428], [82, 48], [720, 48], [720, 428], [648, 428]],
    [[82, 232], [289, 232]], [[350, 232], [528, 232]], [[587, 232], [720, 232]],
    [[457, 48], [457, 297]], [[457, 363], [457, 428]],
  ];
  walls.forEach(wall => pathLine(ctx, wall));

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#84a6ac';
  for (const [x, y, r, from, to] of [[350, 232, 61, Math.PI, Math.PI * 1.5], [587, 232, 59, Math.PI, Math.PI * 1.5], [457, 363, 66, -Math.PI / 2, 0], [648, 428, 69, Math.PI, Math.PI * 1.5]]) {
    pathLine(ctx, [[x, y], [x + r * Math.cos(to), y + r * Math.sin(to)]]);
    ctx.beginPath();
    ctx.arc(x, y, r, from, to);
    ctx.stroke();
  }

  ctx.strokeStyle = '#6e939d';
  ctx.fillStyle = '#4263754c';
  for (const [x, y, width, height] of [[145, 105, 117, 80], [137, 341, 122, 45], [340, 278, 84, 34], [544, 101, 145, 37]]) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#c5d7dc';
  ctx.font = '500 15px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('入户', 614, 454);
}

function drawRoutes(ctx: CanvasRenderingContext2D, points: Point[], circuits: Circuit[], selectedCircuit: string, palette: string[], glow: boolean) {
  const panel = points.find(point => point.type === 'panel');
  if (!panel) return;
  circuits.forEach((circuit, index) => {
    const offset = index % 8 * 9;
    const color = palette[circuit.color];
    const highlighted = !selectedCircuit || selectedCircuit === circuit.id;
    const routeX = panel.x + (index % 2 ? 22 : -20) + offset;
    ctx.lineWidth = highlighted ? 2.4 : 1.7;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.globalAlpha = highlighted ? 0.9 : 0.27;
    if (glow) {
      ctx.shadowBlur = 12;
      ctx.shadowColor = color;
    }
    points.filter(point => point.circuit === circuit.id).forEach(point => {
      const routeY = point.y + (point.y < panel.y ? -1 : 1) * (10 + offset);
      const route: CanvasPoint[] = [[panel.x, panel.y]];
      if (point.waypoints?.length) {
        for (const stop of [...point.waypoints, point]) {
          const [, previousY] = route[route.length - 1];
          route.push([stop.x, previousY], [stop.x, stop.y]);
        }
      } else route.push([routeX, panel.y], [routeX, routeY], [point.x, routeY], [point.x, point.y]);
      pathLine(ctx, route);
    });
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

type PlanOptions = { layout: Layout; points: Point[]; circuits: Circuit[]; showRoutes?: boolean; selectedCircuit?: string; hero?: boolean; paper?: boolean };

export function renderPlan(canvas: HTMLCanvasElement, { layout, points, circuits, showRoutes = true, selectedCircuit = '', hero = false, paper = false }: PlanOptions) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, planSize.width, planSize.height);
  const palette = paper ? printCircuitColors : circuitColors;
  drawGrid(ctx, hero, paper);
  if (layout === 'sample') drawApartment(ctx, paper);
  if (layout === 'assignment') drawAssignmentApartment(ctx);
  if (showRoutes) drawRoutes(ctx, points, circuits, selectedCircuit, palette, hero && !paper);
  if (!hero) return;

  for (const point of points) {
    const circuit = circuits.find(item => item.id === point.circuit);
    const color = circuit ? palette[circuit.color] : paper ? '#2d493c' : '#f6f1de';
    const { x, y } = point;
    ctx.beginPath();
    ctx.roundRect(x - 12, y - 12, 24, 24, paper ? 2 : 5);
    ctx.fillStyle = paper ? '#fbfbf3' : '#152c3f';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();
    paintIcon(ctx, deviceTypes[point.type].icon, 16, color, x - 8, y - 8, 2);
  }
}
