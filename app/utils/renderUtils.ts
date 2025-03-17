import { GridObject, Point } from '../(pages)/types';
import { OBJECT_CONFIGS } from '../(pages)/config/objects';
import { GRID_SIZE } from '../(pages)/constants';
import { getObjectBounds } from './objectUtils';

export class GridRenderer {
  private ctx: CanvasRenderingContext2D;
  private gridCache: ImageData | null = null;
  private lastGridSize: { width: number; height: number } | null = null;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  drawGrid(width: number, height: number) {
    if (this.lastGridSize?.width === width && this.lastGridSize?.height === height && this.gridCache) {
      this.ctx.putImageData(this.gridCache, 0, 0);
      return;
    }

    this.ctx.clearRect(0, 0, width, height);
    this.ctx.strokeStyle = '#ddd';
    this.ctx.lineWidth = 0.5;

    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const offscreenCtx = offscreen.getContext('2d')!;
    offscreenCtx.strokeStyle = '#ddd';
    offscreenCtx.lineWidth = 0.5;

    for (let x = 0; x <= width; x += GRID_SIZE) {
      offscreenCtx.beginPath();
      offscreenCtx.moveTo(x, 0);
      offscreenCtx.lineTo(x, height);
      offscreenCtx.stroke();
    }

    for (let y = 0; y <= height; y += GRID_SIZE) {
      offscreenCtx.beginPath();
      offscreenCtx.moveTo(0, y);
      offscreenCtx.lineTo(width, y);
      offscreenCtx.stroke();
    }

    this.gridCache = offscreenCtx.getImageData(0, 0, width, height);
    this.lastGridSize = { width, height };
    this.ctx.putImageData(this.gridCache, 0, 0);
  }

  drawObject(obj: GridObject) {
    const config = OBJECT_CONFIGS[obj.type];
    this.ctx.strokeStyle = config.color || '#000';
    this.ctx.fillStyle = config.fillColor || 'transparent';
    this.ctx.lineWidth = 2;

    switch (obj.type) {
      case 'window':
        this.drawWindow(obj, config);
        break;
      case 'door':
        this.drawDoor(obj, config);
        break;
      case 'servicePoint':
        this.drawServicePoint(obj, config);
        break;
      case 'fiberStart':
        this.drawFiberStart(obj, config);
        break;
      case 'fiberEnd':
        this.drawFiberEnd(obj, config);
        break;
      case 'wall':
        this.drawWall(obj, config);
        break;
    }
  }

  private drawWindow(obj: GridObject, config: typeof OBJECT_CONFIGS[keyof typeof OBJECT_CONFIGS]) {
    if (obj.x2 !== undefined && obj.y2 !== undefined) {
      const dirX = obj.x2 - obj.x;
      const dirY = obj.y2 - obj.y;
      const dirLength = Math.sqrt(dirX * dirX + dirY * dirY);
      
      if (dirLength > 0) {
        const dirUnitX = dirX / dirLength;
        const dirUnitY = dirY / dirLength;
        const wallDirX = -dirUnitY;
        const wallDirY = dirUnitX;
        
        const halfWidth = config.width / 2;
        const halfHeight = config.height / 2;
        
        const points = [
          { x: obj.x - wallDirX * halfWidth - dirUnitX * halfHeight, y: obj.y - wallDirY * halfWidth - dirUnitY * halfHeight },
          { x: obj.x + wallDirX * halfWidth - dirUnitX * halfHeight, y: obj.y + wallDirY * halfWidth - dirUnitY * halfHeight },
          { x: obj.x + wallDirX * halfWidth + dirUnitX * halfHeight, y: obj.y + wallDirY * halfWidth + dirUnitY * halfHeight },
          { x: obj.x - wallDirX * halfWidth + dirUnitX * halfHeight, y: obj.y - wallDirY * halfWidth + dirUnitY * halfHeight }
        ];
        
        this.ctx.beginPath();
        this.ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
          this.ctx.lineTo(points[i].x, points[i].y);
        }
        this.ctx.closePath();
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(obj.x - wallDirX * halfWidth, obj.y - wallDirY * halfWidth);
        this.ctx.lineTo(obj.x + wallDirX * halfWidth, obj.y + wallDirY * halfWidth);
        this.ctx.stroke();
      }
    } else {
      this.ctx.strokeRect(
        obj.x - config.width / 2,
        obj.y - config.height / 2,
        config.width,
        config.height
      );
      this.ctx.beginPath();
      this.ctx.moveTo(obj.x, obj.y - config.height / 2);
      this.ctx.lineTo(obj.x, obj.y + config.height / 2);
      this.ctx.stroke();
    }
  }

  private drawDoor(obj: GridObject, config: typeof OBJECT_CONFIGS[keyof typeof OBJECT_CONFIGS]) {
    const radius = config.width / 2;
    
    if (obj.x2 !== undefined && obj.y2 !== undefined) {
      const dirX = obj.x2 - obj.x;
      const dirY = obj.y2 - obj.y;
      const dirLength = Math.sqrt(dirX * dirX + dirY * dirY);
      
      if (dirLength > 0) {
        const dirUnitX = dirX / dirLength;
        const dirUnitY = dirY / dirLength;
        const wallDirX = -dirUnitY;
        const wallDirY = dirUnitX;
        
        const wallAngle = Math.atan2(wallDirY, wallDirX);
        const startAngle = wallAngle;
        const endAngle = startAngle + Math.PI / 2;
        
        this.ctx.beginPath();
        this.ctx.arc(obj.x, obj.y, radius, startAngle, endAngle);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(obj.x, obj.y);
        this.ctx.lineTo(obj.x + wallDirX * radius, obj.y + wallDirY * radius);
        this.ctx.stroke();
      }
    } else {
      this.ctx.beginPath();
      this.ctx.arc(obj.x, obj.y, radius, Math.PI, Math.PI * 1.5);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(obj.x, obj.y);
      this.ctx.lineTo(obj.x, obj.y - radius);
      this.ctx.stroke();
    }
  }

  private drawServicePoint(obj: GridObject, config: typeof OBJECT_CONFIGS[keyof typeof OBJECT_CONFIGS]) {
    this.ctx.beginPath();
    this.ctx.arc(obj.x, obj.y, config.width / 2, 0, Math.PI * 2);
    this.ctx.stroke();
  }

  private drawFiberStart(obj: GridObject, config: typeof OBJECT_CONFIGS[keyof typeof OBJECT_CONFIGS]) {
    this.ctx.beginPath();
    this.ctx.arc(obj.x, obj.y, config.width / 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private drawFiberEnd(obj: GridObject, config: typeof OBJECT_CONFIGS[keyof typeof OBJECT_CONFIGS]) {
    this.ctx.fillRect(
      obj.x - config.width / 2,
      obj.y - config.height / 2,
      config.width,
      config.height
    );
  }

  private drawWall(obj: GridObject, config: typeof OBJECT_CONFIGS[keyof typeof OBJECT_CONFIGS]) {
    if (obj.x2 !== undefined && obj.y2 !== undefined) {
      this.ctx.beginPath();
      this.ctx.moveTo(obj.x, obj.y);
      this.ctx.lineTo(obj.x2, obj.y2);
      this.ctx.lineWidth = 4;
      this.ctx.stroke();
    }
  }

  drawFiberPath(path: Point[]) {
    if (path.length < 2) return;
    
    this.ctx.strokeStyle = '#0000ff';
    this.ctx.lineWidth = 2;
    
    this.ctx.beginPath();
    this.ctx.moveTo(path[0].x, path[0].y);
    
    for (let i = 1; i < path.length; i++) {
      this.ctx.lineTo(path[i].x, path[i].y);
    }
    
    this.ctx.stroke();
  }
} 