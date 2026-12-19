import { useLayoutEffect, useRef } from 'react';

export const wireMaterials = {
  copper: { name: '铜', rho: 0.0172, light: '#ffd099', middle: '#c9824a', dark: '#86462e' },
  aluminum: { name: '铝', rho: 0.0282, light: '#edf4fa', middle: '#a4b6c5', dark: '#576b80' },
};

type Material = keyof typeof wireMaterials;
const sideWidth = 372;
const crossWidth = 234;
const height = 146;
const center = height / 2;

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

function drawWire(side: CanvasRenderingContext2D, cross: CanvasRenderingContext2D, material: Material, area: number, stranded: boolean) {
  side.clearRect(0, 0, sideWidth, height);
  cross.clearRect(0, 0, crossWidth, height);
  const colors = wireMaterials[material];
  const solidRadius = 10.5 * Math.sqrt(area);
  const strandRadius = solidRadius / Math.sqrt(7);
  const radius = stranded ? strandRadius * 3 : solidRadius;
  const outer = radius + 13;
  const transition = 190;
  const crossSection = 100;
  const insulation = { light: '#6699b1', middle: '#3e708d', dark: '#244d67' };

  cylinder(side, 24, transition, center, outer, insulation);
  ellipse(side, transition, center, outer * 0.32, outer - 1, '#789eb4');
  ellipse(side, transition, center, radius * 0.35, radius, '#284454');
  ellipse(cross, crossSection, center, outer, outer, '#7aa9bf');
  ellipse(cross, crossSection, center, outer - 2, outer - 2, '#426e86');
  ellipse(cross, crossSection, center, radius + 0.7, radius + 0.7, '#263f50');

  if (stranded) {
    const offsets = Array.from({ length: 6 }, (_, i) => {
      const angle = i * Math.PI / 3;
      return { x: Math.cos(angle) * strandRadius * 2, y: Math.sin(angle) * strandRadius * 2 };
    });
    offsets.push({ x: 0, y: 0 });
    offsets.sort((a, b) => a.x - b.x);
    for (const { x, y } of offsets) {
      cylinder(side, transition + x * 0.32, 337 + x * 0.32, center + y, strandRadius * 0.98, colors);
      ellipse(cross, crossSection + x, center + y, strandRadius * 0.94, strandRadius * 0.94, colors.middle);
      ellipse(cross, crossSection + x, center + y, strandRadius * 0.77, strandRadius * 0.77, colors.light);
    }
  } else {
    cylinder(side, transition, 337, center, radius, colors);
    ellipse(cross, crossSection, center, radius, radius, colors.dark);
    ellipse(cross, crossSection, center, radius - 1.6, radius - 1.6, colors.light);
  }

  side.strokeStyle = '#bbd6e3aa';
  side.lineWidth = 1.2;
  side.strokeRect(24, center - outer, 0.1, 2 * outer);

  const callouts = [
    { mark: '1', color: '#b8d7e3', x: crossSection + (radius + 7) * 0.75, y: center - (radius + 7) * 0.662, labelY: 36 },
    { mark: '2', color: colors.dark, x: crossSection + radius * 0.12, y: center + radius * 0.12, labelY: 112 },
  ];
  for (const { mark, color, x, y, labelY } of callouts) {
    cross.strokeStyle = mark === '2' ? colors.middle : color;
    cross.lineWidth = 1.35;
    cross.beginPath();
    cross.moveTo(x, y);
    cross.lineTo(176, labelY);
    cross.lineTo(193, labelY);
    cross.stroke();
    ellipse(cross, x, y, 2.5, 2.5, color);
    ellipse(cross, 205, labelY, 11.5, 11.5, mark === '2' ? colors.light : color);
    cross.fillStyle = '#1b2c31';
    cross.font = '700 14px Consolas, monospace';
    cross.textAlign = 'center';
    cross.textBaseline = 'middle';
    cross.fillText(mark, 205, labelY + 1);
  }
}

export function WireDiagram({ material, area, stranded }: { material: Material; area: number; stranded: boolean }) {
  const side = useRef<HTMLCanvasElement>(null);
  const section = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const sideContext = side.current?.getContext('2d');
    const crossContext = section.current?.getContext('2d');
    if (sideContext && crossContext) drawWire(sideContext, crossContext, material, area, stranded);
  }, [area, material, stranded]);

  return <figure className="wire-figure">
    <div className="wire-views">
      <div><h3>剥线侧视</h3><canvas ref={side} width={sideWidth} height={height} role="img" aria-label={`金属导体从蓝色绝缘层中心伸出，${stranded ? '内有七根金属丝' : '内有一根实心导体'}。`} /></div>
      <div><h3>正面横截面</h3><canvas ref={section} width={crossWidth} height={height} role="img" aria-label={`横截面，标记 1 是外圈绝缘层，标记 2 是${stranded ? '七股导体的金属' : '中心实心金属'}。`} /></div>
    </div>
    <figcaption className="wire-key"><span><i>1</i>绝缘层不计入</span><span><i style={{ background: wireMaterials[material].light }}>2</i>标称导体截面积 {area} mm²</span></figcaption>
  </figure>;
}
