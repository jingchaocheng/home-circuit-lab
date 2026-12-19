import type { ReactNode } from 'react';

export type Crop = { x: number; y: number; width: number; height: number };
export type Photo = { src: string; width: number; height: number };

function percent(value: number, total: number) {
  return `${value / total * 100}%`;
}

export function PhotoWindow({ photo, crop, alt, children }: { photo: Photo; crop: Crop; alt: string; children?: ReactNode }) {
  return <div className="panel-photo-window" style={{ aspectRatio: `${crop.width} / ${crop.height}` }}>
    <img loading="lazy" src={photo.src} alt={alt} width={photo.width} height={photo.height} style={{
      left: percent(-crop.x, crop.width), top: percent(-crop.y, crop.height), width: percent(photo.width, crop.width),
    }} />
    {children}
  </div>;
}

export function photoOutline(bounds: Crop, view: Crop) {
  return { left: percent(bounds.x - view.x, view.width), top: percent(bounds.y - view.y, view.height), width: percent(bounds.width, view.width), height: percent(bounds.height, view.height) };
}
