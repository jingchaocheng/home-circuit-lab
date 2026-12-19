import { useLayoutEffect, useRef } from 'react';
import { paintIcon, type IconName } from './designer/plan';

export type { IconName } from './designer/plan';

export function Icon({ name, className, color }: { name: IconName; className?: string; color?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, 72, 72);
    paintIcon(ctx, name, 72, color ?? getComputedStyle(canvas).color);
  }, [name, className, color]);
  return <span aria-hidden="true" className={className} data-icon={name}><canvas ref={canvasRef} width={72} height={72} /></span>;
}
