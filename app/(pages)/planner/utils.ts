import { GridObject, Point, RoutingConfig, PathNode, ObjectType, RoutingAlgorithm } from '../../components/types';
import { GRID_SIZE, DEFAULT_ROUTING_CONFIG, OBJECT_CONFIGS, CABLE_LENGTHS } from '../../components/constants';

export { DEFAULT_ROUTING_CONFIG, OBJECT_CONFIGS };
export type { RoutingConfig };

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
  private wallsGrid: boolean[][];

  constructor(width: number, height: number, routingConfig: RoutingConfig) {
    this.cols = Math.ceil(width / GRID_SIZE);
    this.rows = Math.ceil(height / GRID_SIZE);
    this.grid = Array(this.rows).fill(null).map(() => Array(this.cols).fill(true));
    this.wallsGrid = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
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
        this.wallsGrid[y][x] = false;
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
        this.wallsGrid[cell.y][cell.x] = true;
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

  getWallsGrid(): boolean[][] {
    return this.wallsGrid;
  }

  isWalkable(x: number, y: number): boolean {
    const key = `${x},${y}`;
    if (this.gridCache.has(key)) return this.gridCache.get(key)!;
    const result = this.isValidPosition(x, y) && this.grid[y][x];
    this.gridCache.set(key, result);
    return result;
  }

  isWall(x: number, y: number): boolean {
    return this.isValidPosition(x, y) && this.wallsGrid[y][x];
  }
  
  hasAdjacentWall(x: number, y: number): boolean {
    const directions = [
      [-1, 0], [1, 0], [0, -1], [0, 1],
      [-1, -1], [1, -1], [-1, 1], [1, 1]
    ];
    
    for (const [dx, dy] of directions) {
      const nx = x + dx;
      const ny = y + dy;
      if (this.isValidPosition(nx, ny) && this.wallsGrid[ny][nx]) {
        return true;
      }
    }
    
    return false;
  }
  
  getWallProximity(x: number, y: number): number {
    if (this.isWall(x, y)) return 0;
    
    let minDistance = Number.MAX_SAFE_INTEGER;
    const searchRadius = 5;
    
    for (let ny = Math.max(0, y - searchRadius); ny <= Math.min(this.rows - 1, y + searchRadius); ny++) {
      for (let nx = Math.max(0, x - searchRadius); nx <= Math.min(this.cols - 1, x + searchRadius); nx++) {
        if (this.wallsGrid[ny][nx]) {
          const distance = Math.sqrt(Math.pow(nx - x, 2) + Math.pow(ny - y, 2));
          minDistance = Math.min(minDistance, distance);
        }
      }
    }
    
    return minDistance === Number.MAX_SAFE_INTEGER ? 10 : minDistance;
  }
  
  canPlaceFiber(x: number, y: number): boolean {
    const gridX = Math.floor(x / GRID_SIZE);
    const gridY = Math.floor(y / GRID_SIZE);
    return this.isWalkable(gridX, gridY);
  }
}

export class PathFinder {
  private grid: boolean[][];
  private wallsGrid: boolean[][];
  private cols: number;
  private rows: number;
  private openSet: PathNode[];
  private closedSet: Set<string>;
  private nodeCache: Map<string, PathNode>;
  private routingConfig: RoutingConfig;
  private algorithm: RoutingAlgorithm;

  constructor(grid: boolean[][], wallsGrid: boolean[][], routingConfig: RoutingConfig) {
    this.grid = grid;
    this.wallsGrid = wallsGrid;
    this.cols = grid[0].length;
    this.rows = grid.length;
    this.openSet = [];
    this.closedSet = new Set();
    this.nodeCache = new Map();
    this.routingConfig = routingConfig;
    this.algorithm = routingConfig.algorithm;
  }

  findPath(start: Point, end: Point): Point[] | null {
    const startX = Math.floor(start.x / GRID_SIZE);
    const startY = Math.floor(start.y / GRID_SIZE);
    const endX = Math.floor(end.x / GRID_SIZE);
    const endY = Math.floor(end.y / GRID_SIZE);

    if (!this.isValidPosition(startX, startY) || !this.isValidPosition(endX, endY)) return null;
    if (!this.grid[startY][startX] || !this.grid[endY][endX]) return null;

    this.openSet = [];
    this.closedSet.clear();
    this.nodeCache.clear();

    if (this.algorithm === 'besideWallRoute') {
      return this.findBesideWallPath(startX, startY, endX, endY);
    } else {
      return this.findDropCeilingPath(startX, startY, endX, endY);
    }
  }

  private findDropCeilingPath(startX: number, startY: number, endX: number, endY: number): Point[] | null {
    const startNode = this.createNode(startX, startY);
    startNode.g = 0;
    startNode.h = this.heuristic(startX, startY, endX, endY);
    startNode.f = startNode.h;

    this.openSet = [startNode];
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
          existingNeighbor.parent = current;
        } else {
          neighbor.g = tentativeG;
          neighbor.h = this.heuristic(neighbor.x, neighbor.y, endX, endY);
          neighbor.f = neighbor.g + neighbor.h;
          neighbor.parent = current;
          this.openSet.push(neighbor);
          this.nodeCache.set(this.getNodeKey(neighbor.x, neighbor.y), neighbor);
        }
      }
    }

    return null;
  }

  private findBesideWallPath(startX: number, startY: number, endX: number, endY: number): Point[] | null {
    const startNode = this.createNode(startX, startY);
    startNode.g = 0;
    startNode.h = this.heuristic(startX, startY, endX, endY);
    startNode.f = startNode.h;
    
    startNode.wallProximity = this.calculateWallProximity(startX, startY);

    this.openSet = [startNode];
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

        neighbor.wallProximity = this.calculateWallProximity(neighbor.x, neighbor.y);
        
        let moveCost = this.getDistance(current, neighbor);
        
        if (neighbor.wallProximity > 1.5) {
          moveCost += 3 * neighbor.wallProximity;
        } else if (neighbor.wallProximity <= 1) {
          moveCost *= 0.5;
        }
        
        const tentativeG = current.g + moveCost;

        const existingNeighbor = this.nodeCache.get(this.getNodeKey(neighbor.x, neighbor.y));
        if (existingNeighbor) {
          if (tentativeG >= existingNeighbor.g) continue;
          existingNeighbor.g = tentativeG;
          existingNeighbor.f = existingNeighbor.g + existingNeighbor.h;
          existingNeighbor.parent = current;
        } else {
          neighbor.g = tentativeG;
          neighbor.h = this.heuristic(neighbor.x, neighbor.y, endX, endY);
          neighbor.f = neighbor.g + neighbor.h;
          neighbor.parent = current;
          this.openSet.push(neighbor);
          this.nodeCache.set(this.getNodeKey(neighbor.x, neighbor.y), neighbor);
        }
      }
    }

    return null;
  }

  private calculateWallProximity(x: number, y: number): number {
    const directions = [
      [-1, 0], [1, 0], [0, -1], [0, 1],
      [-1, -1], [1, -1], [-1, 1], [1, 1]
    ];
    
    for (const [dx, dy] of directions) {
      const nx = x + dx;
      const ny = y + dy;
      if (this.isValidPosition(nx, ny) && this.wallsGrid[ny][nx]) {
        return 0.5;
      }
    }
    
    const searchRadius = 3;
    let minDistance = Number.MAX_SAFE_INTEGER;
    
    for (let dy = -searchRadius; dy <= searchRadius; dy++) {
      for (let dx = -searchRadius; dx <= searchRadius; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (this.isValidPosition(nx, ny) && this.wallsGrid[ny][nx]) {
          const distance = Math.sqrt(dx * dx + dy * dy);
          minDistance = Math.min(minDistance, distance);
        }
      }
    }
    
    return minDistance === Number.MAX_SAFE_INTEGER ? 10 : minDistance;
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

      const newNode = this.createNode(newX, newY);
      newNode.direction = { x: dx, y: dy };
      neighbors.push(newNode);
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

export const highlightFiberPathAtEndPoint = (
  fiberPaths: Point[][],
  endPointX: number,
  endPointY: number,
  setHighlightedPathIndex: (index: number | null) => void
) => {
  if (!fiberPaths.length) return;

  for (let i = 0; i < fiberPaths.length; i++) {
    const path = fiberPaths[i];
    if (path.length > 0) {
      const endPoint = path[path.length - 1];

      if (Math.abs(endPoint.x - endPointX) <= GRID_SIZE / 2 && Math.abs(endPoint.y - endPointY) <= GRID_SIZE / 2) {
        setHighlightedPathIndex(i);
        return;
      }
    }
  }
};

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
      case 'door': this.drawDoorAndServicePoint(obj, config); break;
      case 'servicePoint': this.drawDoorAndServicePoint(obj, config); break;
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

  private drawDoorAndServicePoint(obj: GridObject, config: { width: number; height: number }) {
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

export const calculatePathDistance = (path: Point[]): number => {
  if (path.length < 2) return 0;
  
  let totalDistance = 0;
  for (let i = 1; i < path.length; i++) {
    const dx = path[i].x - path[i-1].x;
    const dy = path[i].y - path[i-1].y;
    totalDistance += Math.sqrt(dx * dx + dy * dy);
  }
  
  return (totalDistance / GRID_SIZE) * 0.5;
};

export const getCableRequirements = (paths: Point[][]): { length: number, count: number }[] => {
  if (!paths.length) return [];
  
  const pathLengths = paths.map(path => calculatePathDistance(path));
  const result: { length: number, count: number }[] = [];
  const sortedCableLengths = [...CABLE_LENGTHS]
    .filter(l => l !== -1)
    .sort((a, b) => a - b);
  
  for (const pathLength of pathLengths) {
    let cableFound = false;
    
    for (const cableLength of sortedCableLengths) {
      if (pathLength <= cableLength) {
        const existingCable = result.find(r => r.length === cableLength);
        if (existingCable) {
          existingCable.count++;
        } else {
          result.push({ length: cableLength, count: 1 });
        }
        cableFound = true;
        break;
      }
    }
    
    if (!cableFound) {
      const customCable = result.find(r => r.length === -1);
      if (customCable) {
        customCable.count++;
      } else {
        result.push({ length: -1, count: 1 });
      }
    }
  }
  
  return result.sort((a, b) => {
    if (a.length === -1) return 1;
    if (b.length === -1) return -1;
    return a.length - b.length;
  });
};

export const findAllFiberPaths = (
  objects: GridObject[], 
  gridManager: GridManager, 
  routingConfig: RoutingConfig
): Point[][] => {
  const startObjects = objects.filter(obj => obj.type === 'fiberStart');
  if (startObjects.length !== 1) {
    return [];
  }
  
  const endObjects = objects.filter(obj => obj.type === 'fiberEnd');
  if (endObjects.length === 0) {
    return [];
  }
  
  const grid = gridManager.getGrid();
  const wallsGrid = gridManager.getWallsGrid();
  const pathFinder = new PathFinder(grid, wallsGrid, routingConfig);
  
  const start: Point = { x: startObjects[0].x, y: startObjects[0].y };
  const paths: Point[][] = [];
  
  for (const endObj of endObjects) {
    const end: Point = { x: endObj.x, y: endObj.y };
    const path = pathFinder.findPath(start, end);
    
    if (path && path.length > 0) {
      paths.push(path);
    }
  }
  
  return paths;
};

export const drawAll = (
  ctx: CanvasRenderingContext2D,
  renderer: GridRenderer,
  objects: GridObject[],
  showGrid: boolean,
  width: number,
  height: number,
  fiberPaths: Point[][],
  highlightedPathIndex: number | null,
  startPoint: Point | null,
  currentPoint: Point | null,
  selectedTool: string | null,
  previewPosition: Point | null,
  previewWall: GridObject | null,
  gridManager: GridManager | null
) => {
  if (!ctx || !renderer) return;
  
  ctx.clearRect(0, 0, width, height);
  
  if (showGrid) {
    renderer.drawGrid(width, height);
  }
  
  objects.forEach(obj => {
    if (previewWall && obj.type === 'wall' && 
        obj.x === previewWall.x && obj.y === previewWall.y && 
        obj.x2 === previewWall.x2 && obj.y2 === previewWall.y2) {
      return;
    }
    renderer.drawObject(obj);
  });
  
  drawTemporaryWall(ctx, startPoint, currentPoint, selectedTool);
  
  if (previewPosition && selectedTool && ['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].includes(selectedTool)) {
    drawObjectPreview(ctx, renderer, selectedTool, previewPosition, previewWall, gridManager);
  }
  
  fiberPaths.forEach((path, index) => {
    if (index === highlightedPathIndex) {
      return;
    }
    renderer.drawFiberPath(path);
  });
  
  if (highlightedPathIndex !== null && fiberPaths[highlightedPathIndex]) {
    renderer.drawFiberPath(fiberPaths[highlightedPathIndex], true);
  }
};

export const drawTemporaryWall = (
  ctx: CanvasRenderingContext2D,
  startPoint: Point | null,
  currentPoint: Point | null,
  selectedTool: string | null
) => {
  if (!startPoint || !currentPoint || selectedTool !== 'wall') return;
  
  ctx.beginPath();
  ctx.moveTo(startPoint.x, startPoint.y);
  ctx.lineTo(currentPoint.x, currentPoint.y);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.stroke();
  
  const dx = currentPoint.x - startPoint.x;
  const dy = currentPoint.y - startPoint.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  const meters = (distance / GRID_SIZE) * 0.5;
  const formattedDistance = meters.toFixed(1) + ' m';
  
  ctx.font = '12px Arial';
  ctx.fillStyle = '#000';
  
  const textX = startPoint.x + dx / 2;
  const textY = startPoint.y + dy / 2 - 8;
  
  const textWidth = ctx.measureText(formattedDistance).width;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillRect(textX - textWidth / 2 - 2, textY - 12, textWidth + 4, 16);
  
  ctx.fillStyle = '#000';
  ctx.textAlign = 'center';
  ctx.fillText(formattedDistance, textX, textY);
};

export const getObjectPreview = (
  position: Point,
  type: 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd',
  previewWall: GridObject | null,
  gridManager: GridManager | null
): GridObject | null => {
  if ((type === 'fiberStart' || type === 'fiberEnd') &&
      !(gridManager?.canPlaceFiber(position.x, position.y))) {
    return null;
  }

  const config = OBJECT_CONFIGS[type];
  
  if (config.wallThreshold > 0 && previewWall && previewWall.x2 !== undefined && previewWall.y2 !== undefined && ['window', 'door', 'servicePoint'].includes(type)) {
    const A = { x: previewWall.x, y: previewWall.y };
    const B = { x: previewWall.x2, y: previewWall.y2 };
    const P = position;
    
    const ABx = B.x - A.x;
    const ABy = B.y - A.y;
    const ABLength = Math.sqrt(ABx * ABx + ABy * ABy);
    
    if (ABLength > 0) {
      const ABUnit = { x: ABx / ABLength, y: ABy / ABLength };
      
      const APx = P.x - A.x;
      const APy = P.y - A.y;
      const projLength = APx * ABUnit.x + APy * ABUnit.y;
      
      if (projLength < 0 || projLength > ABLength) {
        if (type === 'fiberStart' || type === 'fiberEnd') {
          return { type: type as ObjectType, x: position.x, y: position.y };
        }
        return null;
      }
      
      const Q = { x: A.x + ABUnit.x * projLength, y: A.y + ABUnit.y * projLength };
      
      const perpUnit = { x: -ABUnit.y, y: ABUnit.x };
      
      const previewObject: GridObject = { 
        type: type as ObjectType, 
        x: Q.x, 
        y: Q.y
      };
      
      if (config.usePerpendicularDirection && ['window', 'door', 'servicePoint'].includes(type)) {
        previewObject.x2 = Q.x + perpUnit.x * config.height;
        previewObject.y2 = Q.y + perpUnit.y * config.height;
      }
      
      return previewObject;
    }
  }
  
  return { type: type as ObjectType, x: position.x, y: position.y };
};

export const drawObjectPreview = (
  ctx: CanvasRenderingContext2D, 
  renderer: GridRenderer,
  toolType: string, 
  position: Point,
  previewWall: GridObject | null,
  gridManager: GridManager | null
) => {
  const preview = getObjectPreview(
    position, 
    toolType as 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd',
    previewWall,
    gridManager || null
  );
  
  if (!preview) return;
  
  const originalGlobalAlpha = ctx.globalAlpha;
  
  if (previewWall && previewWall.x2 !== undefined && previewWall.y2 !== undefined) {
    const config = OBJECT_CONFIGS[toolType as 'window' | 'door' | 'servicePoint'];
    
    if (['window', 'door', 'servicePoint'].includes(toolType)) {
      const A = { x: previewWall.x, y: previewWall.y };
      const B = { x: previewWall.x2, y: previewWall.y2 };
      const P = position;
      
      const ABx = B.x - A.x;
      const ABy = B.y - A.y;
      const ABLength = Math.sqrt(ABx * ABx + ABy * ABy);
      
      if (ABLength > 0) {
        const ABUnit = { x: ABx / ABLength, y: ABy / ABLength };
        
        const APx = P.x - A.x;
        const APy = P.y - A.y;
        const projLength = APx * ABUnit.x + APy * ABUnit.y;
        
        const Q = { x: A.x + ABUnit.x * projLength, y: A.y + ABUnit.y * projLength };
        
        const halfWidth = config.width / 2;
        
        const Q1 = { 
          x: Q.x - ABUnit.x * halfWidth, 
          y: Q.y - ABUnit.y * halfWidth 
        };
        const Q2 = { 
          x: Q.x + ABUnit.x * halfWidth, 
          y: Q.y + ABUnit.y * halfWidth 
        };
        
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(Q1.x, Q1.y);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(Q2.x, Q2.y);
        ctx.lineTo(B.x, B.y);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
  }
  
  ctx.globalAlpha = 0.5;
  renderer.drawObject(preview);
  
  ctx.globalAlpha = originalGlobalAlpha;
};

export const updatePreviewWall = (
  position: Point, 
  selectedTool: string | null,
  objects: GridObject[]
): GridObject | null => {
  if (!['window', 'door', 'servicePoint'].includes(selectedTool || '')) {
    return null;
  }
  
  const config = OBJECT_CONFIGS[selectedTool as 'window' | 'door' | 'servicePoint'];
  if (config.wallThreshold === 0) {
    return null;
  }
  
  let closestWall: GridObject | null = null;
  let closestDistance = config.wallThreshold;
  
  for (const obj of objects) {
    if (obj.type === 'wall' && obj.x2 !== undefined && obj.y2 !== undefined) {
      const dist = distanceToLine(position, { x: obj.x, y: obj.y }, { x: obj.x2, y: obj.y2 });
      
      if (dist < closestDistance) {
        closestDistance = dist;
        closestWall = obj;
      }
    }
  }
  
  return closestWall;
};

export const updateObjectOnWall = (
  x: number, 
  y: number, 
  type: 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd',
  objects: GridObject[],
  gridManager: GridManager | null
): GridObject[] => {
  const config = OBJECT_CONFIGS[type];
  
  if (type === 'fiberStart' || type === 'fiberEnd') {
    if (!gridManager?.canPlaceFiber(x, y)) {
      return objects;
    }
  }
  
  if (config.removeExisting) {
    const newObjects = objects.filter(obj => obj.type !== type);
    newObjects.push({ type: type as ObjectType, x, y });
    return newObjects;
  }
  
  if (config.wallThreshold === 0) {
    return [...objects, { type: type as ObjectType, x, y }];
  }
  
  let modified = false;
  const newObjects: GridObject[] = [];
  
  for (const obj of objects) {
    if (obj.type === 'wall' && obj.x2 !== undefined && obj.y2 !== undefined) {
      const P = { x, y };
      const A = { x: obj.x, y: obj.y };
      const B = { x: obj.x2, y: obj.y2 };
      const dist = distanceToLine(P, A, B);
      
      if (dist < config.wallThreshold) {
        const ABx = B.x - A.x;
        const ABy = B.y - A.y;
        const ABLength = Math.sqrt(ABx * ABx + ABy * ABy);
        if (ABLength === 0) continue;
        
        const ABUnit = { x: ABx / ABLength, y: ABy / ABLength };
        
        const APx = P.x - A.x;
        const APy = P.y - A.y;
        const projLength = APx * ABUnit.x + APy * ABUnit.y;
        
        const Q = { x: A.x + ABUnit.x * projLength, y: A.y + ABUnit.y * projLength };
        
        const perpUnit = { x: -ABUnit.y, y: ABUnit.x };
        
        const halfWidth = config.width / 2;
        const Q1 = { 
          x: Q.x - ABUnit.x * halfWidth, 
          y: Q.y - ABUnit.y * halfWidth 
        };
        const Q2 = { 
          x: Q.x + ABUnit.x * halfWidth, 
          y: Q.y + ABUnit.y * halfWidth 
        };
        
        const seg1Length = Math.hypot(Q1.x - A.x, Q1.y - A.y);
        const seg2Length = Math.hypot(B.x - Q2.x, B.y - Q2.y);
        
        if (seg1Length > 4) {
          newObjects.push({ type: 'wall' as ObjectType, x: A.x, y: A.y, x2: Q1.x, y2: Q1.y });
        }
        if (seg2Length > 4) {
          newObjects.push({ type: 'wall' as ObjectType, x: Q2.x, y: Q2.y, x2: B.x, y2: B.y });
        }
        
        const newObj: GridObject = { 
          type: type as ObjectType, 
          x: Q.x, 
          y: Q.y
        };
        
        if (config.usePerpendicularDirection) {
          newObj.x2 = Q.x + perpUnit.x * config.height;
          newObj.y2 = Q.y + perpUnit.y * config.height;
        }
        
        newObjects.push(newObj);
        modified = true;
      } else {
        newObjects.push(obj);
      }
    } else {
      newObjects.push(obj);
    }
  }
  
  if (modified) {
    return newObjects;
  } else {
    return [...objects, { type: type as ObjectType, x, y }];
  }
};

export const eraseObjects = (x: number, y: number, objects: GridObject[]): GridObject[] => {
  let newObjects: GridObject[] = [...objects];
  let modified = false;
  
  const wallToErase = newObjects.find(obj => 
    obj.type === 'wall' && 
    obj.x2 !== undefined && 
    obj.y2 !== undefined && 
    distanceToLine({ x, y }, { x: obj.x, y: obj.y }, { x: obj.x2, y: obj.y2 }) <= OBJECT_CONFIGS.wall.eraseRadius
  );
  
  if (wallToErase && wallToErase.x2 !== undefined && wallToErase.y2 !== undefined) {
    modified = true;
    
    const wallX2 = wallToErase.x2;
    const wallY2 = wallToErase.y2;
    
    const startConnections: Point[] = [];
    const endConnections: Point[] = [];
    
    for (const obj of newObjects) {
      if (obj !== wallToErase && obj.type === 'wall' && obj.x2 !== undefined && obj.y2 !== undefined) {
        if (Math.abs(obj.x - wallToErase.x) < GRID_SIZE / 2 && Math.abs(obj.y - wallToErase.y) < GRID_SIZE / 2) {
          startConnections.push({ x: obj.x, y: obj.y });
        }
        if (Math.abs(obj.x2 - wallToErase.x) < GRID_SIZE / 2 && Math.abs(obj.y2 - wallToErase.y) < GRID_SIZE / 2) {
          startConnections.push({ x: obj.x2, y: obj.y2 });
        }
        
        if (Math.abs(obj.x - wallX2) < GRID_SIZE / 2 && Math.abs(obj.y - wallY2) < GRID_SIZE / 2) {
          endConnections.push({ x: obj.x, y: obj.y });
        }
        if (Math.abs(obj.x2 - wallX2) < GRID_SIZE / 2 && Math.abs(obj.y2 - wallY2) < GRID_SIZE / 2) {
          endConnections.push({ x: obj.x2, y: obj.y2 });
        }
        
        const d1 = distanceToLine({ x: obj.x, y: obj.y }, { x: wallToErase.x, y: wallToErase.y }, { x: wallX2, y: wallY2 });
        const d2 = distanceToLine({ x: obj.x2, y: obj.y2 }, { x: wallToErase.x, y: wallToErase.y }, { x: wallX2, y: wallY2 });
        
        if (d1 < GRID_SIZE / 2) {
          const wallVector = { x: wallX2 - wallToErase.x, y: wallY2 - wallToErase.y };
          const wallLength = Math.sqrt(wallVector.x * wallVector.x + wallVector.y * wallVector.y);
          const t = ((obj.x - wallToErase.x) * wallVector.x + (obj.y - wallToErase.y) * wallVector.y) / (wallLength * wallLength);
          
          if (t > 0 && t < 1) {  
            const intersectionPoint = {
              x: wallToErase.x + t * wallVector.x,
              y: wallToErase.y + t * wallVector.y
            };
            startConnections.push(intersectionPoint);
          }
        }
        
        if (d2 < GRID_SIZE / 2) {
          const wallVector = { x: wallX2 - wallToErase.x, y: wallY2 - wallToErase.y };
          const wallLength = Math.sqrt(wallVector.x * wallVector.x + wallVector.y * wallVector.y);
          const t = ((obj.x2 - wallToErase.x) * wallVector.x + (obj.y2 - wallToErase.y) * wallVector.y) / (wallLength * wallLength);
          
          if (t > 0 && t < 1) {  
            const intersectionPoint = {
              x: wallToErase.x + t * wallVector.x,
              y: wallToErase.y + t * wallVector.y
            };
            endConnections.push(intersectionPoint);
          }
        }
      }
    }
    
    newObjects = newObjects.filter(obj => obj !== wallToErase);
    
    const allConnectionPoints = [...startConnections, ...endConnections];
    if (allConnectionPoints.length > 0) {
      const wallVector = { x: wallX2 - wallToErase.x, y: wallY2 - wallToErase.y };
      const wallLength = Math.sqrt(wallVector.x * wallVector.x + wallVector.y * wallVector.y);
      
      allConnectionPoints.sort((a, b) => {
        const tA = ((a.x - wallToErase.x) * wallVector.x + (a.y - wallToErase.y) * wallVector.y) / (wallLength * wallLength);
        const tB = ((b.x - wallToErase.x) * wallVector.x + (b.y - wallToErase.y) * wallVector.y) / (wallLength * wallLength);
        return tA - tB;
      });
      
      allConnectionPoints.unshift({ x: wallToErase.x, y: wallToErase.y });
      allConnectionPoints.push({ x: wallX2, y: wallY2 });
      
      const uniquePoints: Point[] = [];
      for (let i = 0; i < allConnectionPoints.length; i++) {
        const point = allConnectionPoints[i];
        if (i === 0 || 
            Math.abs(point.x - uniquePoints[uniquePoints.length - 1].x) > GRID_SIZE / 4 || 
            Math.abs(point.y - uniquePoints[uniquePoints.length - 1].y) > GRID_SIZE / 4) {
          uniquePoints.push(point);
        }
      }
      
      for (let i = 0; i < uniquePoints.length - 1; i++) {
        const p1 = uniquePoints[i];
        const p2 = uniquePoints[i + 1];
        
        const segmentVector = { x: p2.x - p1.x, y: p2.y - p1.y };
        const segmentLength = Math.sqrt(segmentVector.x * segmentVector.x + segmentVector.y * segmentVector.y);
        
        if (segmentLength < GRID_SIZE / 2) {
          continue;  
        }
        
        const clickDistance = distanceToLine({ x, y }, p1, p2);
        const t = ((x - p1.x) * segmentVector.x + (y - p1.y) * segmentVector.y) / (segmentLength * segmentLength);
        
        if (clickDistance <= OBJECT_CONFIGS.wall.eraseRadius && t >= 0 && t <= 1) {
          continue;
        }
        
        newObjects.push({
          type: 'wall',
          x: p1.x,
          y: p1.y,
          x2: p2.x,
          y2: p2.y
        });
      }
    }
  } else {
    for (let i = 0; i < newObjects.length; i++) {
      const obj = newObjects[i];
      const distance = Math.sqrt((obj.x - x) * (obj.x - x) + (obj.y - y) * (obj.y - y));
      const config = OBJECT_CONFIGS[obj.type];
      
      if (distance <= config.eraseRadius) {
        newObjects.splice(i, 1);
        i--;
        modified = true;
      }
    }
  }
  
  if (modified) {
    return newObjects;
  }
  
  return objects;
};
