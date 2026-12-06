// Christmas "Count it" picture puzzles, drawn as SVG in a 300 x 200 box.
// Each answer was counted by hand; if you change a drawing, count again!

function svg(content, background) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 300 200">` +
    `<rect x="-50" y="-50" width="400" height="300" fill="${background}"/>${content}</svg>`;
}
const circle = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const label = (x, y, text, size = 16) =>
  `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-weight="bold" font-size="${size}" text-anchor="middle" fill="#fff">${text}</text>`;
// A shiny bauble with a little cap
const bauble = (x, y, r, fill) => `<rect x="${x - r * 0.35}" y="${y - r - 3}" width="${r * 0.7}" height="4" fill="#c9a227"/>` +
  circle(x, y, r, fill) + circle(x - r * 0.35, y - r * 0.35, r * 0.25, '#fff', 'opacity="0.5"');
// A five-pointed star
function star(cx, cy, r, fill) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? r * 0.45 : r, angle = (-90 + i * 36) * Math.PI / 180;
    points.push((cx + radius * Math.cos(angle)).toFixed(1) + ',' + (cy + radius * Math.sin(angle)).toFixed(1));
  }
  return `<polygon points="${points.join(' ')}" fill="${fill}"/>`;
}
// A green Christmas tree made of 3 layers
const tree = (cx, top, width, height) => {
  const layer = (y, w, h) => `<polygon points="${cx},${y} ${cx - w / 2},${y + h} ${cx + w / 2},${y + h}" fill="#1f7a3a"/>`;
  return `<rect x="${cx - width * 0.08}" y="${top + height}" width="${width * 0.16}" height="${height * 0.15}" fill="#6b3d1f"/>` +
    layer(top, width * 0.6, height * 0.45) + layer(top + height * 0.25, width * 0.8, height * 0.45) + layer(top + height * 0.5, width, height * 0.5);
};
const present = (x, y, w, h, box, ribbon) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${box}" rx="2"/>` +
  `<rect x="${x + w / 2 - w * 0.08}" y="${y}" width="${w * 0.16}" height="${h}" fill="${ribbon}"/>` +
  `<rect x="${x}" y="${y + h / 2 - h * 0.08}" width="${w}" height="${h * 0.16}" fill="${ribbon}"/>`;
function snowman(x, y, s, buttons = 3, hat = '#222') {
  let out = circle(x, y + 55 * s, 32 * s, '#fff') + circle(x, y + 10 * s, 24 * s, '#fff') + circle(x, y - 28 * s, 18 * s, '#fff') +
    `<rect x="${x - 15 * s}" y="${y - 47 * s}" width="${30 * s}" height="${5 * s}" fill="${hat}"/>` +
    `<rect x="${x - 10 * s}" y="${y - 68 * s}" width="${20 * s}" height="${22 * s}" fill="${hat}"/>` +
    circle(x - 6 * s, y - 32 * s, 2.5 * s, '#222') + circle(x + 6 * s, y - 32 * s, 2.5 * s, '#222') +
    `<polygon points="${x},${y - 28 * s} ${x + 18 * s},${y - 24 * s} ${x},${y - 23 * s}" fill="#f07c1a"/>` +
    `<rect x="${x - 19 * s}" y="${y - 13 * s}" width="${38 * s}" height="${7 * s}" rx="3" fill="#c62828"/>`;
  for (let i = 0; i < buttons; i++) out += circle(x, y + (2 + i * 10) * s, 2.8 * s, '#222');
  return out;
}

// [difficulty, question, RIGHT, wrong, wrong, wrong, drawing]
const COUNT_BANK = [
  ['e', 'How many presents are under the tree?', '7', '6', '8', '9', () => svg(tree(150, 15, 130, 120) +
    present(40, 150, 40, 35, '#c62828', '#ffd54f') + present(85, 160, 30, 25, '#1e88e5', '#fff') + present(45, 125, 30, 25, '#43a047', '#d32f2f') +
    present(175, 155, 45, 30, '#ffd54f', '#c62828') + present(225, 165, 35, 20, '#8e24aa', '#fff') + present(185, 128, 28, 27, '#1e88e5', '#ffd54f') +
    present(120, 168, 50, 22, '#e91e63', '#fff'), '#1b2f5c')],
  ['m', 'How many baubles are on the tree?', '11', '9', '10', '12', () => svg(tree(150, 10, 200, 170) +
    [[150, 45, '#d32f2f'], [130, 70, '#ffd54f'], [172, 72, '#1e88e5'], [115, 105, '#d32f2f'], [150, 95, '#ffd54f'], [190, 108, '#d32f2f'],
     [95, 150, '#1e88e5'], [130, 140, '#d32f2f'], [170, 150, '#1e88e5'], [210, 155, '#ffd54f'], [150, 168, '#d32f2f']]
      .map(([x, y, c]) => bauble(x, y, 7, c)).join(''), '#cfe8f3')],
  ['h', 'How many triangles are in this tree?', '12', '8', '10', '6', () => svg(
    `<rect x="138" y="180" width="24" height="18" fill="#6b3d1f"/><polygon points="150,15 60,180 240,180" fill="#1f7a3a"/>` +
    `<g stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"><polygon points="150,15 60,180 240,180"/>` +
    `<line x1="150" y1="15" x2="120" y2="180"/><line x1="150" y1="15" x2="180" y2="180"/><line x1="${150 - 90 * 105 / 165}" y1="120" x2="${150 + 90 * 105 / 165}" y2="120"/></g>`, '#1b2f5c')],
  ['m', 'How many squares can you see on this present?', '5', '4', '6', '9', () => svg(
    `<rect x="90" y="40" width="120" height="120" fill="#c62828"/><g stroke="#fff" stroke-width="4" fill="none"><rect x="90" y="40" width="120" height="120"/>` +
    `<line x1="150" y1="40" x2="150" y2="160"/><line x1="90" y1="100" x2="210" y2="100"/></g>` +
    `<ellipse cx="135" cy="32" rx="16" ry="8" fill="#ffd54f"/><ellipse cx="165" cy="32" rx="16" ry="8" fill="#ffd54f"/>`, '#fbe9d0')],
  ['h', 'How many stars are in the sky?', '10', '9', '11', '12', () => svg(
    [[30, 30, 9], [80, 60, 7], [120, 25, 10], [170, 55, 8], [220, 30, 9], [265, 70, 7], [45, 110, 8], [140, 95, 9], [205, 115, 8], [270, 140, 9]]
      .map(([x, y, r]) => star(x, y, r, '#ffd54f')).join('') +
    `<path d="M0 200 L0 170 Q75 150 150 170 Q225 190 300 165 L300 200 Z" fill="#fff"/>`, '#14213d')],
  ['m', 'Which snowman is different?', 'Number 3', 'Number 1', 'Number 2', 'Number 4', () => svg(
    [1, 2, 3, 4].map((n) => snowman(40 + (n - 1) * 73, 95, 0.95, n === 3 ? 2 : 3) + label(40 + (n - 1) * 73, 196, n)).join(''), '#1b2f5c')],
];

module.exports = { COUNT_BANK };
