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
