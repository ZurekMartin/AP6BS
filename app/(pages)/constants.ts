export const profileFields = [
  { label: "settings.email", field: 'email' },
  { label: "settings.username", field: 'username' },
  { label: "settings.name", field: 'name' },
  { label: "settings.surname", field: 'surname' },
  { label: "settings.localization", field: 'localization' }
];

export const localizations = [
  { value: 'cs', label: 'CZ' },
  { value: 'en', label: 'EN' }
];

export const datasetColors = {
  redAnalog: 'rgb(255, 0, 0)',
  greenAnalog: 'rgb(0, 150, 0)',
  redDigital: 'rgb(255, 100, 100)',
  greenDigital: 'rgb(0, 200, 100)'
};

export const filterMaps = {
  'redAnalog': 0,
  'greenAnalog': 1,
  'bothAnalog': 2,
  'redDigital': 3,
  'greenDigital': 4,
  'bothDigital': 5,
  'all': 6
};

export const GRID_SIZE = Number(process.env.NEXT_PUBLIC_GRID_SIZE) || 16;
export const CANVAS_WIDTH = Number(process.env.NEXT_PUBLIC_CANVAS_WIDTH) || 800;
export const CANVAS_HEIGHT = Number(process.env.NEXT_PUBLIC_CANVAS_HEIGHT) || 600;

export const routingAlgorithms = [
  { value: 'besideWallRoute', label: 'planner.besideWallRoute' },
  { value: 'dropceilingRoute', label: 'planner.dropceilingRoute' }
];

export const DEFAULT_ROUTING_CONFIG = {
  allowThroughDoors: true,
  allowThroughWindows: true,
  allowThroughServicePoints: true,
  algorithm: 'besideWallRoute' as 'besideWallRoute' | 'besideWallRoute'
};

export const CABLE_LENGTHS = [0.5, 1, 2, 3, 5, 10, 15, 20, 30, 50, -1];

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
