import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import { Icon } from '../icons';
import { assignmentRooms, roomAt, type AssignmentRoom } from './assignment';
import { boundedPoint, circuitColors, deviceTypes, isDeviceType, planSize, type Design, type DeviceType, type Point, type Position } from './model';
import { pathLine, renderPlan } from './plan';

export const toolMime = 'application/x-home-circuit-point';
const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const;
const canvasCenter = { x: planSize.width / 2, y: planSize.height / 2 };
export type RouteDraft = { id: string; waypoints: Position[]; cursor?: Position };
type Drag = { point: Point; pointerId: number; clientX: number; clientY: number; width: number; height: number; coords?: Position };

type Props = {
  design: Design;
  tool: DeviceType | null;
  routeDraft: RouteDraft | null;
  selectedPoint: string;
  selectedCircuit: string;
  showRoutes: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  onSelect: (id: string) => void;
  onPlace: (type: DeviceType, position: Position) => void;
  onMove: (id: string, position: Position) => void;
  onDelete: (id: string) => void;
  onWaypoint: (position: Position) => void;
  onCursor: (position: Position) => void;
};

function paintRouteDraft(ctx: CanvasRenderingContext2D, route: RouteDraft, color: string) {
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = color;
  ctx.fillStyle = '#142d43';
  for (const { x, y } of route.waypoints) {
    ctx.fillRect(x - 4, y - 4, 8, 8);
    ctx.strokeRect(x - 4, y - 4, 8, 8);
  }
  if (route.cursor) {
    const { x, y } = route.cursor;
    pathLine(ctx, [[x - 10, y], [x + 10, y]]);
    pathLine(ctx, [[x, y - 10], [x, y + 10]]);
  }
}

export function PlanEditor({ design, tool, routeDraft, selectedPoint, selectedCircuit, showRoutes, stageRef, onSelect, onPlace, onMove, onDelete, onWaypoint, onCursor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Drag | null>(null);
  const [moving, setMoving] = useState<{ id: string; position: Position } | null>(null);
  const [placementRoom, setPlacementRoom] = useState<AssignmentRoom>('living');
  const routePoint = routeDraft && design.points.find(point => point.id === routeDraft.id);
  const highlight = routePoint ? routePoint.circuit : selectedCircuit;

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const points = design.points.map(point => {
      if (point.id === routeDraft?.id) return { ...point, waypoints: routeDraft.waypoints };
      if (point.id === moving?.id) return { ...point, ...moving.position };
      return point;
    });
    renderPlan(canvas, { ...design, points, selectedCircuit: highlight, showRoutes: showRoutes || Boolean(routePoint) });
    const ctx = canvas.getContext('2d');
    const selected = points.find(point => point.id === selectedPoint);
    if (ctx && selected && !routeDraft) {
      ctx.save();
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#faf4d9';
      for (const control of points) {
        for (const id of control.controls ?? []) {
          if (control !== selected && id !== selected.id) continue;
          const target = points.find(point => point.id === id);
          if (target) pathLine(ctx, [[control.x, control.y], [target.x, target.y]]);
        }
      }
      ctx.restore();
    }
    if (routeDraft && routePoint) {
      const ctx = canvas.getContext('2d');
      const circuit = design.circuits.find(item => item.id === routePoint.circuit);
      if (ctx && circuit) paintRouteDraft(ctx, routeDraft, circuitColors[circuit.color]);
    }
  }, [design, highlight, moving, routeDraft, routePoint, showRoutes, selectedPoint]);

  function coords(stage: HTMLDivElement, clientX: number, clientY: number) {
    const rect = stage.getBoundingClientRect();
    return boundedPoint((clientX - rect.left) / rect.width * planSize.width, (clientY - rect.top) / rect.height * planSize.height);
  }

  function beginDrag(event: PointerEvent<HTMLButtonElement>, point: Point) {
    if (routeDraft || event.button !== 0 || drag.current || !stageRef.current) return;
    const { width, height } = stageRef.current.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { point, pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY, width, height };
  }

  function dragPoint(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.pointerId) return;
    const dx = event.clientX - state.clientX;
    const dy = event.clientY - state.clientY;
    if (!state.coords && Math.hypot(dx, dy) < 4) return;
    const position = boundedPoint(state.point.x + dx / state.width * planSize.width, state.point.y + dy / state.height * planSize.height);
    state.coords = position;
    setMoving({ id: state.point.id, position });
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.pointerId) return;
    drag.current = null;
    setMoving(null);
    const { point, coords: position } = state;
    if (position && (position.x !== point.x || position.y !== point.y)) onMove(point.id, position);
    else onSelect(point.id);
  }

  function cancelDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setMoving(null);
  }

  function stageClick(event: MouseEvent<HTMLDivElement>) {
    if (routeDraft && event.detail > 0) { onWaypoint(coords(event.currentTarget, event.clientX, event.clientY)); return; }
    if (tool && (event.target === event.currentTarget || event.target === canvasRef.current)) onPlace(tool, coords(event.currentTarget, event.clientX, event.clientY));
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const key = event.key;
    const direction = Object.hasOwn(directions, key) ? directions[key as keyof typeof directions] : null;
    const activate = key === 'Enter' || key === ' ';
    if (event.target === event.currentTarget && routeDraft) {
      const origin = routeDraft.cursor ?? routeDraft.waypoints.at(-1) ?? canvasCenter;
      if (direction) {
        event.preventDefault();
        const size = event.shiftKey ? 30 : 10;
        onCursor(boundedPoint(origin.x + direction[0] * size, origin.y + direction[1] * size));
      } else if (activate) {
        event.preventDefault();
        onWaypoint(origin);
      }
      return;
    }
    if (routeDraft) return;
    const marker = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-point]');
    const point = marker && design.points.find(item => item.id === marker.dataset.point);
    if (point && direction) {
      event.preventDefault();
      const size = event.shiftKey ? 20 : 5;
      const position = boundedPoint(point.x + direction[0] * size, point.y + direction[1] * size);
      if (position.x !== point.x || position.y !== point.y) onMove(point.id, position);
    } else if (point && (key === 'Delete' || key === 'Backspace')) {
      event.preventDefault();
      onDelete(point.id);
    } else if (event.target === event.currentTarget && tool && activate) {
      event.preventDefault();
      if (design.layout !== 'assignment') {
        onPlace(tool, canvasCenter);
      } else {
        const room = assignmentRooms[placementRoom];
        const spots = [0.5, 0.3, 0.7].flatMap(y => [0.5, 0.27, 0.73].map(x => boundedPoint(room.x + x * room.width, room.y + y * room.height)));
        const spot = spots.find(candidate => design.points.every(item => Math.hypot(item.x - candidate.x, item.y - candidate.y) >= 48));
        onPlace(tool, spot ?? spots[0]);
      }
    }
  }

  return <section className="design-card workspace" aria-label="线路设计画布">
    <div className="workspace-head"><h2>点位与回路</h2><span>{design.points.length} 个点位</span></div>
    <div className="canvas-scroll">
      <div className={`design-stage${tool || routeDraft ? ' placing' : ''}`} id="design-stage" ref={stageRef} tabIndex={0} aria-label="户型画布" aria-describedby="canvas-help"
        onClick={stageClick} onKeyDown={handleKeys} onPointerMove={dragPoint} onPointerUp={endDrag} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
        onDragOver={event => { if (!routeDraft && event.dataTransfer.types.includes(toolMime)) event.preventDefault(); }}
        onDrop={event => {
          const type = event.dataTransfer.getData(toolMime);
          if (routeDraft || !isDeviceType(type)) return;
          event.preventDefault();
          onPlace(type, coords(event.currentTarget, event.clientX, event.clientY));
        }}>
        <canvas ref={canvasRef} id="design-plan" width={planSize.width} height={planSize.height} aria-hidden="true" />
        <div id="point-layer">{design.points.map(point => {
          const circuit = design.circuits.find(item => item.id === point.circuit);
          const color = circuit ? circuitColors[circuit.color] : point.type === 'panel' ? '#f9e7ab' : '#ced8e3';
          const muted = highlight && point.type !== 'panel' && point.circuit !== highlight;
          const description = `${point.name}，${point.type === 'panel' ? '供电起点' : circuit?.name ?? '未分配回路'}`;
          const { x, y } = moving?.id === point.id ? moving.position : point;
          return <button type="button" key={point.id} data-point={point.id} className={`point-marker${muted ? ' muted' : ''}`}
            style={{ '--point-color': color, left: `${x / planSize.width * 100}%`, top: `${y / planSize.height * 100}%` } as CSSProperties}
            aria-pressed={point.id === selectedPoint} aria-label={design.layout === 'assignment' ? `${description}，${roomAt({ x, y })?.name ?? '房间外'}` : description} title={description}
            onPointerDown={event => beginDrag(event, point)} onClick={event => { if (event.detail === 0 && !routeDraft) onSelect(point.id); }}>
            <Icon color={color} name={deviceTypes[point.type].icon} />
          </button>;
        })}</div>
      </div>
    </div>
    {design.layout === 'assignment' && <label className="keyboard-room">键盘放置区域<select value={placementRoom} onChange={event => setPlacementRoom(event.currentTarget.value as AssignmentRoom)}>{Object.entries(assignmentRooms).map(([value, room]) => <option key={value} value={value}>{room.name}</option>)}</select></label>}
    <p className="canvas-help" id="canvas-help">{design.layout === 'assignment' ? '选工具后，在画布上点击落点。用键盘时先选放置区域，再聚焦画布并按回车。方向键可移动选中的点位。' : '点位可拖动。键盘可在画布中央放置点位，选中点位后可用方向键移动。'}</p>
  </section>;
}
