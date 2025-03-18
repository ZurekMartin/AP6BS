import { ObjectType, ObjectConfig } from '../(pages)/types';
import { GRID_SIZE } from '../(pages)/constants';

export const OBJECT_CONFIGS: Record<ObjectType, ObjectConfig> = {
  [ObjectType.WINDOW]: {
    width: GRID_SIZE * 5,
    height: GRID_SIZE,
    wallThreshold: GRID_SIZE / 2,
    usePerpendicularDirection: true,
    removeExisting: false,
    eraseRadius: GRID_SIZE * 2.5,
    color: '#000',
    fillColor: 'transparent'
  },
  [ObjectType.DOOR]: {
    width: GRID_SIZE * 2 * 2,
    height: GRID_SIZE * 2,
    wallThreshold: GRID_SIZE / 2,
    usePerpendicularDirection: true,
    removeExisting: false,
    eraseRadius: GRID_SIZE * 2,
    color: '#000',
    fillColor: 'transparent'
  },
  [ObjectType.SERVICE_POINT]: {
    width: GRID_SIZE,
    height: GRID_SIZE / 2,
    wallThreshold: GRID_SIZE / 2,
    usePerpendicularDirection: true,
    removeExisting: false,
    eraseRadius: GRID_SIZE,
    color: '#ff6b6b',
    fillColor: 'transparent'
  },
  [ObjectType.FIBER_START]: {
    width: GRID_SIZE,
    height: GRID_SIZE / 2,
    wallThreshold: 0,
    usePerpendicularDirection: false,
    removeExisting: true,
    eraseRadius: GRID_SIZE,
    color: '#000',
    fillColor: '#000'
  },
  [ObjectType.FIBER_END]: {
    width: GRID_SIZE,
    height: GRID_SIZE / 2,
    wallThreshold: 0,
    usePerpendicularDirection: false,
    removeExisting: false,
    eraseRadius: GRID_SIZE,
    color: '#000',
    fillColor: '#000'
  },
  [ObjectType.WALL]: {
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