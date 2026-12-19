import { useLayoutEffect, useRef } from 'react';

export const wireMaterials = {
  copper: { name: '铜', rho: 0.0172, light: '#ffd099', middle: '#c9824a', dark: '#86462e' },
  aluminum: { name: '铝', rho: 0.0282, light: '#edf4fa', middle: '#a4b6c5', dark: '#576b80' },
};

type Material = keyof typeof wireMaterials;
const width = 690;
const height = 178;
const center = 90;

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
}

function cylinder(ctx: CanvasRenderingContext2D, from: number, to: number, y: number, radius: number, colors: { light: string; middle: string; dark: string }) {
  const shine = ctx.createLinearGradient(0, y - radius, 0, y + radius);
  shine.addColorStop(0, colors.middle);
  shine.addColorStop(0.31, colors.light);
  shine.addColorStop(0.67, colors.middle);
  shine.addColorStop(1, colors.dark);
  ctx.fillStyle = shine;
  ctx.fillRect(from, y - radius, to - from, 2 * radius);
  ellipse(ctx, to, y, radius * 0.33, radius, colors.dark);
  ellipse(ctx, to + 0.4, y, radius * 0.28, radius * 0.91, colors.middle);
}

function drawWire(ctx: CanvasRenderingContext2D, material: Material, area: number, stranded: boolean) {
  ctx.clearRect(0, 0, width, height);
  const colors = wireMaterials[material];
  const solidRadius = 11.5 * Math.sqrt(area);
  const strandRadius = solidRadius / Math.sqrt(7);
  const radius = stranded ? strandRadius * 3 : solidRadius;
  const outer = radius + 13;
  const transition = 278;
  const crossSection = 566;
  const insulation = { light: '#6699b1', middle: '#3e708d', dark: '#244d67' };

  cylinder(ctx, 43, transition, center, outer, insulation);
  ellipse(ctx, transition, center, outer * 0.32, outer - 1, '#789eb4');
  ellipse(ctx, transition, center, radius * 0.35, radius, '#284454');
  ellipse(ctx, crossSection, center, outer, outer, '#7aa9bf');
  ellipse(ctx, crossSection, center, outer - 2, outer - 2, '#426e86');
  ellipse(ctx, crossSection, center, radius + 0.7, radius + 0.7, '#263f50');

  if (stranded) {
    const offsets = Array.from({ length: 6 }, (_, i) => {
      const angle = i * Math.PI / 3;
      return { x: Math.cos(angle) * strandRadius * 2, y: Math.sin(angle) * strandRadius * 2 };
    });
    offsets.push({ x: 0, y: 0 });
    offsets.sort((a, b) => a.x - b.x);
    for (const { x, y } of offsets) {
      cylinder(ctx, transition + x * 0.32, 439 + x * 0.32, center + y, strandRadius * 0.98, colors);
      ellipse(ctx, crossSection + x, center + y, strandRadius * 0.94, strandRadius * 0.94, colors.middle);
      ellipse(ctx, crossSection + x, center + y, strandRadius * 0.77, strandRadius * 0.77, colors.light);
    }
  } else {
    cylinder(ctx, transition, 439, center, radius, colors);
    ellipse(ctx, crossSection, center, radius, radius, colors.dark);
    ellipse(ctx, crossSection, center, radius - 1.6, radius - 1.6, colors.light);
  }

  ctx.strokeStyle = '#7797ae65';
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(483, 20);
  ctx.lineTo(483, 158);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#bbd6e3aa';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(43, center - outer, 0.1, 2 * outer);
}

export function WireDiagram({ material, area, stranded }: { material: Material; area: number; stranded: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (ctx) drawWire(ctx, material, area, stranded);
  }, [area, material, stranded]);

  return <figure className="wire-figure">
    <canvas ref={canvas} width={width} height={height} role="img" aria-label={`单芯${wireMaterials[material].name}线剥线和横截面。蓝色绝缘环包住${stranded ? '七根金属丝' : '一根实心导体'}，金属从端面中心伸出。`} />
    <figcaption className="wire-views"><span>剥线侧视</span><span>横截面</span></figcaption>
    <div className="wire-key"><span><i />绝缘层</span><span><i style={{ background: wireMaterials[material].light }} />导体截面</span></div>
  </figure>;
}
