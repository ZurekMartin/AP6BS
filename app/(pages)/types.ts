export enum ObjectType {
  WINDOW = 'window',
  DOOR = 'door',
  FIBER_START = 'fiberStart',
  FIBER_END = 'fiberEnd',
  WALL = 'wall',
  SERVICE_POINT = 'servicePoint'
}

export interface Point {
  x: number;
  y: number;
}

export interface GridObject {
  type: ObjectType;
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  rotation?: number;
  width?: number;
  height?: number;
}

export interface UserData {
    name?: string
    surname?: string
    email: string
    username?: string
    localization?: string
}

export interface HistoryData {
    id: string
    date: string
    name: string
    image: string
    preview?: string
}

export interface ObjectConfig {
  width: number;
  height: number;
  wallThreshold: number;
  usePerpendicularDirection: boolean;
  removeExisting: boolean;
  eraseRadius: number;
  color?: string;
  fillColor?: string;
}
