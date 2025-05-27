export const navigation = [
    { name: "navigation.dashboard", href: '/dashboard', current: false },
    { name: "navigation.planner", href: '/planner', current: false },
    { name: "navigation.data", href: '/data', current: false },
    { name: "navigation.settings", href: '/settings', current: false },
  ]

export const equipmentSections = [
  { key: 'devices', titleKey: 'data.measurementDevice' },
  { key: 'modules', titleKey: 'data.modules' },
  { key: 'cables', titleKey: 'data.cables' },
  { key: 'others', titleKey: 'data.additionalEquipment' }
];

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

export const CABLE_LENGTHS = [0.5, 1.0, 2.0, 3.0, 5.0, 10.0, 15.0, 20.0, 30.0, 50.0, -1];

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

export const NO_BEND = 'NO_BEND';

export const experiment1Data = {    
    equipment: {
        devices: ['EMONA_TIMS', 'NOTEBOOK'],
        modules: ['AUDIO_OSCILLATOR', 'FIBER_OPTIC_TX_RED', 'FIBER_OPTIC_TX_GREEN', 'FIBER_OPTIC_RX'],
        cables: ['BANANA_CABLES', 'OPTICAL_PATCH_CABLE'],
        others: ['PICOSCOPE', 'RADIUS_PAPER']
    },
    
    equipmentSettings: {
        audioOscillator: {
            frequency: '1 000'
        },
        fiberOpticTx: {
            txGain: 'LO',
            inputSignalLevel: 'ANALOG / DIGITAL'
        },
        fiberOpticRx: {
            sensitivityRange: 'LO',
            gainSettings: {
                redAnalog: 'cca 3/4',
                greenAnalog: 'cca 3/4',
                redDigital: 'LO',
                greenDigital: 'LO'
            },
            outputSignalLevel: 'ANALOG / DIGITAL'
        }
    },

    inputVoltages: {
        redAnalog: '1,825',
        greenAnalog: '1,825',
        redDigital: '2,262',
        greenDigital: '2,262'
    },

    bendRadii: ['7,5', '12,5', '19,0', '25,0', '38,0', '50,0', 'NO_BEND'],
    redAnalog: ['1,667', '2,619', '2,976', '3,214', '3,413', '3,492', '3,650'],
    greenAnalog: ['1,825', '2,778', '3,175', '3,373', '3,492', '3,571', '3,611'],
    redDigital: ['3,333', '3,333', '3,333', '3,333', '3,333', '3,333', '3,333'],
    greenDigital: ['3,214', '3,214', '3,214', '3,214', '3,214', '3,214', '3,214'],

    attenuation: {
        redAnalog: ['6,80', '2,89', '1,78', '1,10', '0,58', '0,38', '0,00'],
        greenAnalog: ['5,93', '2,28', '1,11', '0,59', '0,29', '0,10', '0,00'],
        redDigital: ['0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00'],
        greenDigital: ['0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00']
    }
};

export const experiment2Data = {
    equipment: {
        devices: ['EMONA_TIMS', 'NOTEBOOK'],
        modules: ['AUDIO_OSCILLATOR', 'FIBER_OPTIC_TX_RED', 'FIBER_OPTIC_TX_GREEN', 'FIBER_OPTIC_RX'],
        cables: ['BANANA_CABLES', 'OPTICAL_PATCH_CABLES', 'FIBER_HOLDERS'],
        others: ['PICOSCOPE', 'ANGLE_PAPER']
    },
    
    moduleSettings: {
        audioOscillator: {
            frequency: '1 000'
        },
        fiberOpticTx: {
            txGain: 'LO',
            inputSignalLevel: 'ANALOG / DIGITAL'
        },
        fiberOpticRx: {
            sensitivityRange: 'LO',
            gainSettings: {
                redAnalog: 'HI',
                greenAnalog: 'HI',
                redDigital: 'HI',
                greenDigital: 'HI'
            },
            outputSignalLevel: 'ANALOG / DIGITAL'
        }
    },

    inputVoltages: {
        redAnalog: '1,825',
        greenAnalog: '1,825',
        redDigital: '1,635',
        greenDigital: '1,635'
    },

    angles: ['0', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55', '60'],
    redAnalog: ['2,302', '2,103', '1,786', '1,627', '1,071', '0,992', '0,873', '0,674', '0,595', '0,238', '0,119', '0,079', '-'],
    greenAnalog: ['2,222', '2,024', '1,905', '1,825', '1,349', '1,111', '0,833', '0,476', '0,277', '0,198', '0,158', '0,119', '-'],
    redDigital: ['2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '-'],
    greenDigital: ['2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '2,308', '-'],

    attenuation: {
        redAnalog: ['0,00', '0,79', '2,20', '3,01', '6,65', '7,31', '8,42', '10,67', '11,75', '19,71', '25,73', '29,29', '-'],
        greenAnalog: ['0,00', '0,81', '1,34', '1,71', '4,34', '6,02', '8,52', '13,38', '18,09', '21,00', '22,95', '25,42', '-'],
        redDigital: ['0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '-'],
        greenDigital: ['0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '0,00', '-']
    },

    numericalAperture: {
        measuredAcceptanceAngle: '30',
        calculatedValue: '0,5',
        manufacturerValue: '0,5'
    }
};

export const experiment3Data = {    
    equipment: {
        devices: ['EMONA_TIMS', 'NOTEBOOK', 'HAIR_DRYER'],
        modules: ['AUDIO_OSCILLATOR', 'FIBER_OPTIC_TX_RED', 'FIBER_OPTIC_TX_GREEN', 'FIBER_OPTIC_RX'],
        cables: ['BANANA_CABLES', 'OPTICAL_PATCH_CABLE'],
        others: ['PICOSCOPE']
    },
    
    equipmentSettings: {
        audioOscillator: {
            frequency: '1 000'
        },
        fiberOpticTx: {
            txGain: 'LO',
            inputSignalLevel: 'ANALOG / DIGITAL'
        },
        fiberOpticRx: {
            sensitivityRange: 'LO',
            gainSettings: {
                redAnalog: 'HI',
                greenAnalog: 'HI',
                redDigital: 'HI',
                greenDigital: 'HI'
            },
            outputSignalLevel: 'ANALOG / DIGITAL'
        }
    },

    inputVoltages: {
        redAnalog: '1,825',
        greenAnalog: '1,825',
        redDigital: '4,008',
        greenDigital: '4,008'
    },

    temperatures: ['25', '40', '55', '70'],
    redAnalog: ['6,666', '6,666', '6,666', '6,746'],
    greenAnalog: ['6,984', '6,984', '6,984', '7,063'],
    redDigital: ['5,873', '5,873', '5,873', '5,952'],
    greenDigital: ['5,873', '5,873', '5,873', '5,952'],
};
  