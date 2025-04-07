import { GridObject, Point } from '../types';

const GRID_SIZE = Number(process.env.NEXT_PUBLIC_GRID_SIZE) || 16;

export interface RoutingConfig {
  allowThroughDoors: boolean;
  allowThroughWindows: boolean;
  allowThroughServicePoints: boolean;
}

export const DEFAULT_ROUTING_CONFIG: RoutingConfig = {
  allowThroughDoors: true,
  allowThroughWindows: true,
  allowThroughServicePoints: true,
};

export const OBJECT_CONFIGS = {
  window: {
    width: GRID_SIZE * 2,
    height: GRID_SIZE,
    wallThreshold: GRID_SIZE / 2,
    usePerpendicularDirection: true,
    removeExisting: false,
    eraseRadius: GRID_SIZE * 2.5,
    color: '#000',
    fillColor: 'transparent'
  },
  door: {
    width: GRID_SIZE * 2,
    height: GRID_SIZE,
    wallThreshold: GRID_SIZE / 2,
    usePerpendicularDirection: true,
    removeExisting: false,
    eraseRadius: GRID_SIZE * 2,
    color: '#d3d3d3',
    fillColor: 'transparent'
  },
  servicePoint: {
    width: GRID_SIZE / 2,
    height: GRID_SIZE / 2,
    wallThreshold: GRID_SIZE / 2,
    usePerpendicularDirection: true,
    removeExisting: false,
    eraseRadius: GRID_SIZE,
    color: '#ff0000',
    fillColor: 'transparent'
  },
  fiberStart: {
    width: GRID_SIZE,
    height: GRID_SIZE / 2,
    wallThreshold: 0,
    usePerpendicularDirection: false,
    removeExisting: true,
    eraseRadius: GRID_SIZE,
    color: '#000',
    fillColor: '#000'
  },
  fiberEnd: {
    width: GRID_SIZE / 2,
    height: GRID_SIZE / 2,
    wallThreshold: 0,
    usePerpendicularDirection: false,
    removeExisting: false,
    eraseRadius: GRID_SIZE,
    color: '#000',
    fillColor: '#000'
  },
  wall: {
    width: GRID_SIZE / 2,
    height: GRID_SIZE / 2,
    wallThreshold: GRID_SIZE / 2,
    usePerpendicularDirection: false,
    removeExisting: false,
    eraseRadius: GRID_SIZE / 2,
    color: '#000',
    fillColor: 'transparent'
  }
};

export const snapToGridCenter = (x: number, y: number, canvasRect?: DOMRect): Point => {
  if (canvasRect) {
    const scaleX = canvasRect.width / (Number(process.env.NEXT_PUBLIC_CANVAS_WIDTH) || 800);
    const scaleY = canvasRect.height / (Number(process.env.NEXT_PUBLIC_CANVAS_HEIGHT) || 600);
    
    x = x / scaleX;
    y = y / scaleY;
  }
  
  return {
    x: Math.floor(x / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2,
    y: Math.floor(y / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2
  };
};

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

export const bresenham = (x0: number, y0: number, x1: number, y1: number): Point[] => {
  const points: Point[] = [];
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (true) {
    points.push({ x: x0, y: y0 });

    if (x0 === x1 && y0 === y1) break;
    
    const e2 = 2 * err;
    if (e2 > -dy) {
      if (x0 === x1) break;
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      if (y0 === y1) break;
      err += dx;
      y0 += sy;
    }
  }

  return points;
};

export class GridManager {
  private grid: boolean[][];
  private cols: number;
  private rows: number;
  private objects: GridObject[];
  private gridCache: Map<string, boolean>;
  private routingConfig: RoutingConfig;

  constructor(width: number, height: number, routingConfig: RoutingConfig) {
    this.cols = Math.ceil(width / GRID_SIZE);
    this.rows = Math.ceil(height / GRID_SIZE);
    this.grid = Array(this.rows).fill(null).map(() => Array(this.cols).fill(true));
    this.objects = [];
    this.gridCache = new Map();
    this.routingConfig = routingConfig;
  }

  setRoutingConfig(config: RoutingConfig) {
    this.routingConfig = config;
    this.updateGrid(this.objects);
  }

  updateGrid(objects: GridObject[]) {
    this.objects = objects;
    this.gridCache.clear();
    
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        this.grid[y][x] = true;
      }
    }

    const walls = objects.filter(obj => obj.type === 'wall');
    const windows = objects.filter(obj => obj.type === 'window');
    const doors = objects.filter(obj => obj.type === 'door');
    const servicePoints = objects.filter(obj => obj.type === 'servicePoint');

    for (const obj of walls) this.updateWall(obj);
    for (const obj of windows) this.updateWindow(obj);
    for (const obj of doors) this.updateDoor(obj);
    for (const obj of servicePoints) this.updateServicePoint(obj);
  }

  private updateWall(obj: GridObject) {
    if (obj.x2 === undefined || obj.y2 === undefined) return;
    
    const x0 = Math.floor(obj.x / GRID_SIZE);
    const y0 = Math.floor(obj.y / GRID_SIZE);
    const x1 = Math.floor(obj.x2 / GRID_SIZE);
    const y1 = Math.floor(obj.y2 / GRID_SIZE);
    
    const cells = bresenham(x0, y0, x1, y1);
    
    for (const cell of cells) {
      if (this.isValidPosition(cell.x, cell.y)) {
        this.grid[cell.y][cell.x] = false;
      }
    }
  }

  private updateWindow(obj: GridObject) {
    if (obj.x2 === undefined || obj.y2 === undefined) return;
    
    if (!this.routingConfig.allowThroughWindows) {
      const cellX = Math.floor(obj.x / GRID_SIZE);
      const cellY = Math.floor(obj.y / GRID_SIZE);
      
      const dirX = obj.x2 - obj.x;
      const dirY = obj.y2 - obj.y;
      const dirLength = Math.sqrt(dirX * dirX + dirY * dirY);
      
      if (dirLength > 0) {
        const wallDirX = dirX / dirLength;
        const wallDirY = dirY / dirLength;
        
        const perpX = -wallDirY;
        const perpY = wallDirX;
        
        if (this.isValidPosition(cellX, cellY)) {
          this.grid[cellY][cellX] = false;
        }
        
        for (let i = -2; i <= 2; i++) {
          if (i === 0) continue;
          
          const blockX = Math.floor((obj.x + perpX * GRID_SIZE * i) / GRID_SIZE);
          const blockY = Math.floor((obj.y + perpY * GRID_SIZE * i) / GRID_SIZE);
          
          if (this.isValidPosition(blockX, blockY)) {
            this.grid[blockY][blockX] = false;
          }
        }
        
        for (let i = 1; i <= 2; i++) {
          const blockX = Math.floor((obj.x - perpX * GRID_SIZE * i) / GRID_SIZE);
          const blockY = Math.floor((obj.y - perpY * GRID_SIZE * i) / GRID_SIZE);
          
          if (this.isValidPosition(blockX, blockY)) {
            this.grid[blockY][blockX] = false;
          }
        }
      }
    }
  }

  private updateDoor(obj: GridObject) {
    if (obj.x2 === undefined || obj.y2 === undefined) return;
    
    const cellX = Math.floor(obj.x / GRID_SIZE);
    const cellY = Math.floor(obj.y / GRID_SIZE);
    
    if (this.isValidPosition(cellX, cellY) && !this.routingConfig.allowThroughDoors) {
      this.grid[cellY][cellX] = false;
    }
  }

  private updateServicePoint(obj: GridObject) {
    if (obj.x2 === undefined || obj.y2 === undefined) return;
    this.updateLinearObject(obj, !this.routingConfig.allowThroughServicePoints);
  }

  private updateLinearObject(obj: GridObject, isBlocked: boolean) {
    const bounds = getObjectBounds(obj);
    const minX = Math.floor(bounds.minX / GRID_SIZE);
    const minY = Math.floor(bounds.minY / GRID_SIZE);
    const maxX = Math.floor(bounds.maxX / GRID_SIZE);
    const maxY = Math.floor(bounds.maxY / GRID_SIZE);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (this.isValidPosition(x, y)) {
          this.grid[y][x] = !isBlocked;
        }
      }
    }
  }

  private isValidPosition(x: number, y: number): boolean {
    return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
  }

  getGrid(): boolean[][] {
    return this.grid;
  }

  isWalkable(x: number, y: number): boolean {
    const key = `${x},${y}`;
    if (this.gridCache.has(key)) return this.gridCache.get(key)!;
    const result = this.isValidPosition(x, y) && this.grid[y][x];
    this.gridCache.set(key, result);
    return result;
  }
  
  canPlaceFiber(x: number, y: number): boolean {
    const gridX = Math.floor(x / GRID_SIZE);
    const gridY = Math.floor(y / GRID_SIZE);
    return this.isWalkable(gridX, gridY);
  }
}

interface PathNode {
  x: number;
  y: number;
  g: number;
  h: number;
  f: number;
  parent: PathNode | null;
  direction?: { x: number; y: number };
}

export class PathFinder {
  private grid: boolean[][];
  private cols: number;
  private rows: number;
  private openSet: PathNode[];
  private closedSet: Set<string>;
  private nodeCache: Map<string, PathNode>;
  private routingConfig: RoutingConfig;

  constructor(grid: boolean[][], routingConfig: RoutingConfig) {
    this.grid = grid;
    this.cols = grid[0].length;
    this.rows = grid.length;
    this.openSet = [];
    this.closedSet = new Set();
    this.nodeCache = new Map();
    this.routingConfig = routingConfig;
  }

  findPath(start: Point, end: Point): Point[] | null {
    const startX = Math.floor(start.x / GRID_SIZE);
    const startY = Math.floor(start.y / GRID_SIZE);
    const endX = Math.floor(end.x / GRID_SIZE);
    const endY = Math.floor(end.y / GRID_SIZE);

    if (!this.isValidPosition(startX, startY) || !this.isValidPosition(endX, endY)) return null;
    if (!this.grid[startY][startX] || !this.grid[endY][endX]) return null;

    const startNode = this.createNode(startX, startY);
    startNode.g = 0;
    startNode.h = this.heuristic(startX, startY, endX, endY);
    startNode.f = startNode.h;

    this.openSet = [startNode];
    this.closedSet.clear();
    this.nodeCache.clear();
    this.nodeCache.set(this.getNodeKey(startX, startY), startNode);

    while (this.openSet.length > 0) {
      const current = this.getLowestFNode();
      
      if (current.x === endX && current.y === endY) {
        return this.reconstructPath(current);
      }

      this.openSet = this.openSet.filter(node => node !== current);
      this.closedSet.add(this.getNodeKey(current.x, current.y));

      for (const neighbor of this.getNeighbors(current)) {
        if (this.closedSet.has(this.getNodeKey(neighbor.x, neighbor.y))) continue;

        const tentativeG = current.g + this.getDistance(current, neighbor);

        const existingNeighbor = this.nodeCache.get(this.getNodeKey(neighbor.x, neighbor.y));
        if (existingNeighbor) {
          if (tentativeG >= existingNeighbor.g) continue;
          existingNeighbor.g = tentativeG;
          existingNeighbor.f = existingNeighbor.g + existingNeighbor.h;
        } else {
          neighbor.g = tentativeG;
          neighbor.h = this.heuristic(neighbor.x, neighbor.y, endX, endY);
          neighbor.f = neighbor.g + neighbor.h;
          this.openSet.push(neighbor);
          this.nodeCache.set(this.getNodeKey(neighbor.x, neighbor.y), neighbor);
        }
      }
    }

    return null;
  }

  private isValidPosition(x: number, y: number): boolean {
    return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
  }

  private createNode(x: number, y: number): PathNode {
    return { x, y, g: Infinity, h: 0, f: Infinity, parent: null };
  }

  private getNodeKey(x: number, y: number): string {
    return `${x},${y}`;
  }

  private getLowestFNode(): PathNode {
    let lowest = this.openSet[0];
    for (let i = 1; i < this.openSet.length; i++) {
      if (this.openSet[i].f < lowest.f) lowest = this.openSet[i];
    }
    return lowest;
  }

  private getNeighbors(node: PathNode): PathNode[] {
    const neighbors: PathNode[] = [];
    const directions = [
      [-1, 0], [1, 0], [0, -1], [0, 1],
      [-1, -1], [1, -1], [-1, 1], [1, 1]
    ];

    for (const [dx, dy] of directions) {
      const newX = node.x + dx;
      const newY = node.y + dy;

      if (!this.isValidPosition(newX, newY) || !this.grid[newY][newX]) continue;

      if (dx !== 0 && dy !== 0) {
        const canMoveDiagonally = this.grid[node.y + dy][node.x] && this.grid[node.y][node.x + dx];
        if (!canMoveDiagonally) continue;
      }

      const existingNode = this.nodeCache.get(this.getNodeKey(newX, newY));
      if (existingNode) {
        neighbors.push(existingNode);
      } else {
        const newNode = this.createNode(newX, newY);
        newNode.direction = { x: dx, y: dy };
        newNode.parent = node;
        neighbors.push(newNode);
      }
    }

    return neighbors;
  }

  private getDistance(a: PathNode, b: PathNode): number {
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    return dx === dy ? 1.414 : 1;
  }

  private heuristic(x1: number, y1: number, x2: number, y2: number): number {
    const dx = Math.abs(x1 - x2);
    const dy = Math.abs(y1 - y2);
    return Math.max(dx, dy) + (Math.sqrt(2) - 1) * Math.min(dx, dy);
  }

  private reconstructPath(node: PathNode): Point[] {
    const path: Point[] = [];
    let current: PathNode | null = node;

    while (current) {
      path.unshift({
        x: current.x * GRID_SIZE + GRID_SIZE / 2,
        y: current.y * GRID_SIZE + GRID_SIZE / 2
      });
      current = current.parent;
    }

    return path;
  }
}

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
      case 'window': this.drawWindow(obj, config); break;
      case 'door': this.drawDoor(obj, config); break;
      case 'servicePoint': this.drawServicePoint(obj, config); break;
      case 'fiberStart': this.drawFiberStart(obj, config); break;
      case 'fiberEnd': this.drawFiberEnd(obj, config); break;
      case 'wall': this.drawWall(obj); break;
    }
  }

  private drawWindow(obj: GridObject, config: { width: number; height: number }) {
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

  private drawDoor(obj: GridObject, config: { width: number; height: number }) {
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
        
        this.ctx.beginPath();
        this.ctx.moveTo(obj.x - wallDirX * halfWidth, obj.y - wallDirY * halfWidth);
        this.ctx.lineTo(obj.x + wallDirX * halfWidth, obj.y + wallDirY * halfWidth);
        this.ctx.stroke();
      }
    } else {
      this.ctx.beginPath();
      this.ctx.moveTo(obj.x - config.width / 2, obj.y);
      this.ctx.lineTo(obj.x + config.width / 2, obj.y);
      this.ctx.stroke();
    }
  }

  private drawServicePoint(obj: GridObject, config: { width: number; height: number }) {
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
        
        this.ctx.beginPath();
        this.ctx.moveTo(obj.x - wallDirX * halfWidth, obj.y - wallDirY * halfWidth);
        this.ctx.lineTo(obj.x + wallDirX * halfWidth, obj.y + wallDirY * halfWidth);
        this.ctx.stroke();
      }
    } else {
      this.ctx.beginPath();
      this.ctx.moveTo(obj.x - config.width / 2, obj.y);
      this.ctx.lineTo(obj.x + config.width / 2, obj.y);
      this.ctx.stroke();
    }
  }

  private drawFiberStart(obj: GridObject, config: { width: number; height: number }) {
    this.ctx.beginPath();
    this.ctx.arc(obj.x, obj.y, config.width / 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private drawFiberEnd(obj: GridObject, config: { width: number; height: number }) {
    this.ctx.fillRect(
      obj.x - config.width / 2,
      obj.y - config.height / 2,
      config.width,
      config.height
    );
  }

  private drawWall(obj: GridObject) {
    if (obj.x2 !== undefined && obj.y2 !== undefined) {
      this.ctx.beginPath();
      this.ctx.moveTo(obj.x, obj.y);
      this.ctx.lineTo(obj.x2, obj.y2);
      this.ctx.lineWidth = 4;
      this.ctx.stroke();
    }
  }

  drawFiberPath(path: Point[], highlight: boolean = false) {
    if (path.length < 2) return;
    
    if (highlight) {
      this.ctx.strokeStyle = '#ff0000';
      this.ctx.lineWidth = 3;
    } else {
      this.ctx.strokeStyle = '#0000ff';
      this.ctx.lineWidth = 2;
    }
    
    this.ctx.beginPath();
    
    this.ctx.moveTo(path[0].x, path[0].y);
    
    const cornerRadius = GRID_SIZE / 2;
    
    for (let i = 1; i < path.length - 1; i++) {
      const pt1 = path[i-1];
      const pt2 = path[i];
      const pt3 = path[i+1];
      
      const dx1 = pt2.x - pt1.x;
      const dy1 = pt2.y - pt1.y;
      const dx2 = pt3.x - pt2.x;
      const dy2 = pt3.y - pt2.y;
      
      if (dx1 !== dx2 || dy1 !== dy2) {
        const len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
        const len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
        
        const actualRadius = Math.min(cornerRadius, len1 / 2, len2 / 2);
        
        const nx1 = dx1 / len1;
        const ny1 = dy1 / len1;
        const nx2 = dx2 / len2;
        const ny2 = dy2 / len2;
        
        const control1x = pt2.x - nx1 * actualRadius;
        const control1y = pt2.y - ny1 * actualRadius;
        const control2x = pt2.x + nx2 * actualRadius;
        const control2y = pt2.y + ny2 * actualRadius;
        
        this.ctx.lineTo(control1x, control1y);
        
        this.ctx.quadraticCurveTo(pt2.x, pt2.y, control2x, control2y);
      } else {
        this.ctx.lineTo(pt2.x, pt2.y);
      }
    }
    
    if (path.length > 1) {
      this.ctx.lineTo(path[path.length - 1].x, path[path.length - 1].y);
    }
    
    this.ctx.stroke();
    
    if (highlight) {
      this.ctx.fillStyle = '#ff0000';
      this.ctx.beginPath();
      this.ctx.arc(path[0].x, path[0].y, GRID_SIZE / 4, 0, Math.PI * 2);
      this.ctx.fill();
      
      const endPoint = path[path.length - 1];
      const size = GRID_SIZE / 4;
      this.ctx.fillRect(
        endPoint.x - size,
        endPoint.y - size,
        size * 2,
        size * 2
      );
    }
  }
} 