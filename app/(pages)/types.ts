export type ObjectType = 'window' | 'door' | 'fiberStart' | 'fiberEnd' | 'wall' | 'servicePoint';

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
  name?: string;
  surname?: string;
  email: string;
  username?: string;
  localization?: string;
}

export interface HistoryData {
  id: string;
  date: string;
  name: string;
  preview?: string;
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

export interface FaqItem {
  question: string;
  answer: string;
}
