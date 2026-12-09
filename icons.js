const NS = 'http://www.w3.org/2000/svg';

export function svg(tag, attrs = {}) {
  const element = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, String(value));
  return element;
}

const paths = {
  source: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9z M14 3v6h5 M9 13l-2 2 2 2m5-4 2 2-2 2',
  process: 'M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4m-7 2v4',
  encoder: 'M8 5h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  module: 'M3.5 3.5h7v7h-7z M13.5 3.5h7v7h-7z M3.5 13.5h7v7h-7z M13.5 13.5h7v7h-7z',
  output: 'M4 12h5m0 0V6h6m-6 6v6h6 M16 3h5v5h-5z M16 15.5h5v5h-5z',
  memory: 'M4 6c0-4.7 16-4.7 16 0s-16 4.7-16 0z M4 6v6c0 4.7 16 4.7 16 0V6 M4 12v6c0 4.7 16 4.7 16 0v-6',
  activity: 'M2 13h4l3-8 5 15 3-9 2 2h3',
  control: 'M4 7h8m4 0h4M4 17h3m4 0h9 M14 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M9 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  loss: 'M4 5h9m-9 7h6m-6 7h6 M13 15l3 3 5-7',
  router: 'M4 12h5q3 0 3-3V7q0-2 3-2h5m-8 7q0 2 2 4l3 3h3 M17 2l3 3-3 3m0 8 3 3-3 3',
  note: 'M4 4h16v10l-6 6H4z M14 20v-6h6 M8 8h8m-8 4h4',
  decision: 'M12 3l9 9-9 9-9-9z M12 8.5v4m0 3.2h.01',
  network: 'M5 6a2 2 0 1 0 0 .1z M19 6a2 2 0 1 0 0 .1z M5 18a2 2 0 1 0 0 .1z M19 18a2 2 0 1 0 0 .1z M12 12a2 2 0 1 0 0 .1z M6.8 7.2l3.8 3.6 M17.2 7.2l-3.8 3.6 M6.8 16.8l3.8-3.6 M17.2 16.8l-3.8-3.6',
  rewire: 'M4 7h5l6 10h5 M17 14l3 3-3 3 M4 17h5l2.2-3.7 M13.2 10.2L15 7h5 M17 4l3 3-3 3',
  freeze: 'M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v9H5z M12 15v2',
  schedule: 'M3 18h18 M5 6c5 0 7 4 10 8s3 3 4 3',
  summary: 'M4 5h16M4 10h16M4 15h10M4 20h7',
  layers: 'M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  boards: 'M3 5h15v12H3z M7 20h14V9',
  board: 'M3 5h18v14H3z M7 10h4m2 4h4',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', close: 'M6 6l12 12M18 6 6 18',
  fit: 'M9 3H4v5m11-5h5v5M4 16v5h5m11-5v5h-5 M9 9h6v6H9z',
  select: 'M5 3l14 9-7 1.7-3.5 6.8z',
  hand: 'M8 13V6a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v7c0 5-2.7 8-6.5 8-2.5 0-4-.8-5.8-3.2l-4.2-5.5a1.5 1.5 0 0 1 2.2-2z',
  connect: 'M3 4h5v5H3z M16 15h5v5h-5z M8 6.5h3.5a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 0 1.5 1.5H16',
  plusbox: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M12 8v8m-4-4h8',
  group: 'M4 6a2 2 0 0 1 2-2h4m4 0h4a2 2 0 0 1 2 2v4m0 4v4a2 2 0 0 1-2 2h-4m-4 0H6a2 2 0 0 1-2-2v-4m0-4V6',
  undo: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12', redo: 'M15 5l5 5-5 5m5-5H10a6 6 0 0 0 0 12',
  down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6', more: 'M5 12h.01M12 12h.01M19 12h.01',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4', upload: 'M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4',
  check: 'm4 12 5 5L20 6', synced: 'M6.5 17H6a4.5 4.5 0 0 1-.5-9 6.5 6.5 0 0 1 12.3-1.4 5 5 0 0 1 1.7 9.5 M9 16l3 3 5-6',
  warn: 'M12 3 2 20h20z M12 9v5m0 3h.01', reload: 'M20 8a8 8 0 1 0 0 8m0-13v5h-5',
  copy: 'M8 8h12v13H8z M16 8V3H3v13h5', trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  folder: 'M3 6h6l2 2h10v11H3z', file: 'M5 3h9l5 5v13H5z M14 3v5h5',
  keyboard: 'M2 6h20v12H2z M6 10h.3m3 0h.3m3 0h.3m3 0h.3M8 14h8',
  sidebar: 'M3 4h18v16H3z M9 4v16', pencil: 'm4 16-1 5 5-1L20 8l-4-4z M14 6l4 4',
  vector: 'M3 4h5v5H3z M16 15h5v5h-5z M8 6h5a5 5 0 0 1 5 5v4',
  image: 'M4 5h16v14H4z M8.5 10a1.5 1.5 0 1 0 0 .1z M4 16l5-4 4 3 3-2 4 3',
  print: 'M6 9V4h12v5 M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2 M6 14h12v6H6z',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  grid: 'M4 4h16v16H4z M4 12h16 M12 4v16',
  chart: 'M4 19h16 M7 16v-5 M12 16V7 M17 16v-8',
  json: 'M8 3H6q-2 0-2 2v4q0 3-2 3 2 0 2 3v4q0 2 2 2h2M16 3h2q2 0 2 2v4q0 3 2 3-2 0-2 3v4q0 2-2 2h-2',
};

export function icon(name, size = 18) {
  const element = svg('svg', {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 1.65,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
    class: 'icon',
  });
  element.append(svg('path', {
    d: paths[name] || paths.module,
    ...(name === 'more' ? {'stroke-width': 3.8} : {}),
  }));
  return element;
}
