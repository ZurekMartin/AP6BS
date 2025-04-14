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
            frequency: 1000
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

    bendRadii: ['7,5', '12,5', '19', '25', '38', '50', 'NO_BEND'],
    redAnalog: ['1,667', '2,619', '2,976', '3,214', '3,413', '3,492', '3,650'],
    greenAnalog: ['1,825', '2,778', '3,175', '3,373', '3,492', '3,571', '3,611'],
    redDigital: ['3,333', '3,333', '3,333', '3,333', '3,333', '3,333', '3,333'],
    greenDigital: ['3,214', '3,214', '3,214', '3,214', '3,214', '3,214', '3,214'],

    attenuation: {
        redAnalog: ['6,8', '2,89', '1,78', '1,1', '0,58', '0,38', '0'],
        greenAnalog: ['5,93', '2,26', '1,11', '0,59', '0,29', '0,1', '0'],
        redDigital: ['0', '0', '0', '0', '0', '0', '0'],
        greenDigital: ['0', '0', '0', '0', '0', '0', '0']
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
            frequency: 1000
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
        redAnalog: ['0', '0,77', '2,19', '3,02', '6,65', '7,32', '8,42', '10,67', '11,75', '19,71', '25,71', '29,28', '-'],
        greenAnalog: ['0', '0,82', '1,33', '1,71', '4,34', '6,02', '8,53', '13,38', '18,09', '21,01', '22,95', '25,42', '-'],
        redDigital: ['0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '-'],
        greenDigital: ['0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '-']
    },

    numericalAperture: {
        measuredAcceptanceAngle: '25°',
        calculatedValue: '0,423',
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
            frequency: 1000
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
