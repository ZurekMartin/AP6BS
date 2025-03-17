import { GridObject, ObjectType } from '../(pages)/types';
import { GRID_SIZE } from '../(pages)/constants';
import { OBJECT_CONFIGS } from '../(pages)/config/objects';
import { getObjectBounds } from './objectUtils';
import { RoutingConfig } from '../(pages)/config/routing';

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

    for (const obj of objects) {
      if (obj.type === ObjectType.WALL) {
        this.updateWall(obj);
      }
    }

    for (const obj of objects) {
      if (obj.type === ObjectType.WINDOW) {
        this.updateWindow(obj);
      }
    }

    for (const obj of objects) {
      if (obj.type === ObjectType.DOOR) {
        this.updateDoor(obj);
      }
    }

    for (const obj of objects) {
      if (obj.type === ObjectType.SERVICE_POINT) {
        this.updateServicePoint(obj);
      }
    }

    for (const obj of objects) {
      if (obj.type === ObjectType.FIBER_START || obj.type === ObjectType.FIBER_END) {
        this.updateFiberPoint(obj);
      }
    }
  }

  private updateWall(obj: GridObject) {
    if (obj.x2 === undefined || obj.y2 === undefined) return;
    this.updateLinearObject(obj, true);
  }

  private updateWindow(obj: GridObject) {
    if (obj.x2 === undefined || obj.y2 === undefined) return;
    this.updateLinearObject(obj, !this.routingConfig.allowThroughWindows);
  }

  private updateDoor(obj: GridObject) {
    if (obj.x2 === undefined || obj.y2 === undefined) return;
    this.updateLinearObject(obj, !this.routingConfig.allowThroughDoors);
  }

  private updateServicePoint(obj: GridObject) {
    const config = OBJECT_CONFIGS[obj.type];
    const radius = Math.ceil(config.width / (2 * GRID_SIZE));
    this.updateCircularObject(obj, radius, !this.routingConfig.allowThroughServicePoints);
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

  private updateCircularObject(obj: GridObject, radius: number, isBlocked: boolean) {
    const centerX = Math.floor(obj.x / GRID_SIZE);
    const centerY = Math.floor(obj.y / GRID_SIZE);

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const x = centerX + dx;
        const y = centerY + dy;
        
        if (this.isValidPosition(x, y)) {
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance <= radius) {
            this.grid[y][x] = !isBlocked;
          }
        }
      }
    }
  }

  private updateFiberPoint(obj: GridObject) {
    const config = OBJECT_CONFIGS[obj.type];
    const radius = Math.ceil(config.width / (2 * GRID_SIZE));
    this.updateCircularObject(obj, radius, false);
  }

  private isValidPosition(x: number, y: number): boolean {
    return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
  }

  getGrid(): boolean[][] {
    return this.grid;
  }

  isWalkable(x: number, y: number): boolean {
    const key = `${x},${y}`;
    if (this.gridCache.has(key)) {
      return this.gridCache.get(key)!;
    }

    const result = this.isValidPosition(x, y) && this.grid[y][x];
    this.gridCache.set(key, result);
    return result;
  }

  getObjects(): GridObject[] {
    return this.objects;
  }

  getObjectsByType(type: ObjectType): GridObject[] {
    return this.objects.filter(obj => obj.type === type);
  }

  getRoutingConfig(): RoutingConfig {
    return this.routingConfig;
  }
} 