import { Point } from '../(pages)/types';
import { GRID_SIZE } from '../(pages)/constants';
import { RoutingConfig } from '../(pages)/config/routing';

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

    if (!this.isValidPosition(startX, startY) || !this.isValidPosition(endX, endY)) {
      return null;
    }

    if (!this.grid[startY][startX] || !this.grid[endY][endX]) {
      return null;
    }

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
        if (this.closedSet.has(this.getNodeKey(neighbor.x, neighbor.y))) {
          continue;
        }

        const tentativeG = current.g + this.getDistance(current, neighbor);

        const existingNeighbor = this.nodeCache.get(this.getNodeKey(neighbor.x, neighbor.y));
        if (existingNeighbor) {
          if (tentativeG >= existingNeighbor.g) {
            continue;
          }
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
    return {
      x,
      y,
      g: Infinity,
      h: 0,
      f: Infinity,
      parent: null
    };
  }

  private getNodeKey(x: number, y: number): string {
    return `${x},${y}`;
  }

  private getLowestFNode(): PathNode {
    let lowest = this.openSet[0];
    for (let i = 1; i < this.openSet.length; i++) {
      if (this.openSet[i].f < lowest.f) {
        lowest = this.openSet[i];
      }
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

      if (!this.isValidPosition(newX, newY) || !this.grid[newY][newX]) {
        continue;
      }

      if (dx !== 0 && dy !== 0) {
        const canMoveDiagonally = this.grid[node.y + dy][node.x] && this.grid[node.y][node.x + dx];
        if (!canMoveDiagonally) {
          continue;
        }
      }

      if (node.parent && node.direction) {
        const newDirection = { x: dx, y: dy };
        const angle = this.calculateAngle(node.direction, newDirection);
        const bendRadius = this.routingConfig.bendRadius / GRID_SIZE;
        
        if (angle > 90 && bendRadius < 1) {
          continue;
        }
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

  private calculateAngle(dir1: { x: number; y: number }, dir2: { x: number; y: number }): number {
    const dot = dir1.x * dir2.x + dir1.y * dir2.y;
    const mag1 = Math.sqrt(dir1.x * dir1.x + dir1.y * dir1.y);
    const mag2 = Math.sqrt(dir2.x * dir2.x + dir2.y * dir2.y);
    
    if (mag1 === 0 || mag2 === 0) return 0;
    
    const cosAngle = dot / (mag1 * mag2);
    const angle = Math.acos(Math.max(-1, Math.min(1, cosAngle)));
    return angle * (180 / Math.PI);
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