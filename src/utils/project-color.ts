const projectColors = new Map([
  ['Сайт студии', 'purple'],
  ['Приложение', 'blue'],
  ['Исследования', 'teal'],
  ['Маркетинг', 'orange'],
]);

const palette = ['rose', 'purple', 'teal', 'blue', 'orange'];

export function projectColor(name: string) {
  const defaultColor = palette[name.length % palette.length];

  return projectColors.get(name) ?? defaultColor;
}
