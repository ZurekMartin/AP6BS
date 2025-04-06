export const experiment1Data = {    
    equipment: {
        devices: ['EMONA TIMS 301C - PC enabled', 'Notebook s USB portem'],
        modules: ['AUDIO OSCILLATOR', 'FIBER OPTIC TX (RED)', 'FIBER OPTIC TX (GREEN)', 'FIBER OPTIC RX'],
        cables: ['4x - 4 mm banánkový propojovací kabel', 'Optický patch kabel 1m'],
        others: ['PicoScope 7 software', 'Papír s předkreslenými poloměry ohybu vlákna']
    },
    
    equipmentSettings: {
        audioOscillator: {
            frequency: 1000
        },
        fiberOpticTx: {
            txGain: 'LO',
            inputSignalLevel: 'ANALOG'
        },
        fiberOpticRx: {
            sensitivityRange: 'LO',
            gainSettings: {
                redAnalog: 'cca 3/4',
                greenAnalog: 'cca 3/4',
                redDigital: 'LO',
                greenDigital: 'LO'
            },
            outputSignalLevel: 'ANALOG'
        }
    },

    inputVoltages: {
        redAnalog: '1,825',
        greenAnalog: '1,825',
        redDigital: '2,262',
        greenDigital: '2,262'
    },

    bendRadii: ['7,5', '12,5', '19', '25', '38', '50', 'Bez ohybu'],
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
        devices: ['EMONA TIMS 301C - PC enabled', 'Notebook s USB portem'],
        modules: ['AUDIO OSCILLATOR', 'FIBER OPTIC TX (RED)', 'FIBER OPTIC TX (GREEN)', 'FIBER OPTIC RX'],
        cables: ['4x - 4 mm banánkový propojovací kabel', 'Optický patch kabel 1m', '2x - držák vlákna'],
        others: ['PicoScope 7 software', 'Papír s předkreslenými úhly']
    },
    
    moduleSettings: {
        audioOscillator: {
            frequency: 1000
        },
        fiberOpticTx: {
            txGain: 'LO',
            inputSignalLevel: 'ANALOG'
        },
        fiberOpticRx: {
            sensitivityRange: 'LO',
            gainSettings: {
                redAnalog: 'HI',
                greenAnalog: 'HI'
            },
            outputSignalLevel: 'ANALOG'
        }
    },

    inputVoltages: {
        redAnalog: '1,825',
        greenAnalog: '1,825'
    },

    angles: ['0', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55', '60'],
    redAnalog: ['2,302', '2,103', '1,786', '1,627', '1,071', '0,992', '0,873', '0,674', '0,595', '0,238', '0,119', '0,079', '0,039'],
    greenAnalog: ['2,222', '2,024', '1,905', '1,825', '1,349', '1,111', '0,833', '0,476', '0,277', '0,198', '0,158', '0,119', '0,039'],

    numericalAperture: {
        measuredAcceptanceAngle: '25°',
        calculatedValue: '0,423',
        manufacturerValue: '0,5'
    }
};
