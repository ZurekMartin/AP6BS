import { Point, GridObject } from '../(pages)/types';
import { GRID_SIZE } from '../(pages)/constants';
import { OBJECT_CONFIGS } from '../(pages)/config/objects';

export const snapToGridCenter = (x: number, y: number): Point => ({
  x: Math.floor(x / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2,
  y: Math.floor(y / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2
});

export const distanceToLine = (point: Point, lineStart: Point, lineEnd: Point): number => {
  const A = point.x - lineStart.x;
  const B = point.y - lineStart.y;
  const C = lineEnd.x - lineStart.x;
  const D = lineEnd.y - lineStart.y;
  
  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  
  if (lenSq === 0) return Math.sqrt(A * A + B * B);
  
  const param = dot / lenSq;
  let xx, yy;
  
  if (param < 0) {
    xx = lineStart.x;
    yy = lineStart.y;
  } else if (param > 1) {
    xx = lineEnd.x;
    yy = lineEnd.y;
  } else {
    xx = lineStart.x + param * C;
    yy = lineStart.y + param * D;
  }
  
  const dx = point.x - xx;
  const dy = point.y - yy;
  return Math.sqrt(dx * dx + dy * dy);
};

export const calculateObjectPosition = (
  point: Point,
  wallStart: Point,
  wallEnd: Point,
  config: typeof OBJECT_CONFIGS[keyof typeof OBJECT_CONFIGS]
): { position: Point; rotation: number } => {
  const ABx = wallEnd.x - wallStart.x;
  const ABy = wallEnd.y - wallStart.y;
  const ABLength = Math.sqrt(ABx * ABx + ABy * ABy);
  
  if (ABLength === 0) {
    return { position: point, rotation: 0 };
  }
  
  const ABUnit = { x: ABx / ABLength, y: ABy / ABLength };
  const APx = point.x - wallStart.x;
  const APy = point.y - wallStart.y;
  const projLength = APx * ABUnit.x + APy * ABUnit.y;
  
  const Q = {
    x: wallStart.x + ABUnit.x * projLength,
    y: wallStart.y + ABUnit.y * projLength
  };
  
  const rotation = Math.atan2(ABUnit.y, ABUnit.x);
  
  return { position: Q, rotation };
};

export const getObjectBounds = (obj: GridObject): { minX: number; minY: number; maxX: number; maxY: number } => {
  const config = OBJECT_CONFIGS[obj.type];
  const halfWidth = config.width / 2;
  const halfHeight = config.height / 2;
  
  if (obj.x2 !== undefined && obj.y2 !== undefined) {
    const dirX = obj.x2 - obj.x;
    const dirY = obj.y2 - obj.y;
    const dirLength = Math.sqrt(dirX * dirX + dirY * dirY);
    
    if (dirLength > 0) {
      const dirUnitX = dirX / dirLength;
      const dirUnitY = dirY / dirLength;
      const wallDirX = -dirUnitY;
      const wallDirY = dirUnitX;
      
      const points = [
        { x: obj.x - wallDirX * halfWidth, y: obj.y - wallDirY * halfWidth },
        { x: obj.x + wallDirX * halfWidth, y: obj.y + wallDirY * halfWidth },
        { x: obj.x2 - wallDirX * halfWidth, y: obj.y2 - wallDirY * halfWidth },
        { x: obj.x2 + wallDirX * halfWidth, y: obj.y2 + wallDirY * halfWidth }
      ];
      
      return {
        minX: Math.min(...points.map(p => p.x)),
        minY: Math.min(...points.map(p => p.y)),
        maxX: Math.max(...points.map(p => p.x)),
        maxY: Math.max(...points.map(p => p.y))
      };
    }
  }
  
  return {
    minX: obj.x - halfWidth,
    minY: obj.y - halfHeight,
    maxX: obj.x + halfWidth,
    maxY: obj.y + halfHeight
  };
}; 