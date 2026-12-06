// Flags for the "Flags" questions in the question bank (server only).
//
// Every flag is drawn as SVG: a picture written as text, made of rectangles,
// circles, stars and lines at x/y positions. All flags use a 300 × 200 box
// (x goes right, y goes down). The admin's browser turns the SVG into a JPEG
// picture for the question, just like a picture you'd upload yourself.

const W = 300, H = 200;

function svg(content, viewBox = `0 0 ${W} ${H}`) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="900" height="600" preserveAspectRatio="none">${content}</svg>`;
}

function rect(x, y, w, h, fill) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
}

// Equal stripes: across = horizontal stripes, otherwise vertical. `sizes` lets
// stripes have different widths (e.g. Spain 1:2:1).
function stripes(colours, across, sizes = colours.map(() => 1)) {
  const total = sizes.reduce((a, b) => a + b, 0);
  let at = 0;
  return colours.map((colour, i) => {
    const size = (sizes[i] / total) * (across ? H : W);
    const part = across ? rect(0, at, W, size + 0.5, colour) : rect(at, 0, size + 0.5, H, colour);
    at += size;
    return part;
  }).join('');
}

// A star with `points` points around (cx, cy); the first point faces `angle` degrees (−90 = up).
function star(cx, cy, r, fill, points = 5, angle = -90, inner = 0.382) {
  const corners = [];
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? r : r * inner;
    const a = ((angle + (i * 180) / points) * Math.PI) / 180;
    corners.push(`${(cx + radius * Math.cos(a)).toFixed(1)},${(cy + radius * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${corners.join(' ')}" fill="${fill}"/>`;
}

function circle(cx, cy, r, fill) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
}

// Nordic cross (Denmark, Sweden, Finland): the upright bar sits left of the middle.
function nordic(background, cross, x = 97, width = 32) {
  return rect(0, 0, W, H, background) + rect(x, 0, width, H, cross) + rect(0, 100 - width / 2, W, width, cross);
}

// Nordic cross with a border (Norway, Iceland).
function nordicBordered(background, border, cross) {
  return rect(0, 0, W, H, background) +
    rect(82, 0, 55, H, border) + rect(0, 75, W, 50, border) +
    rect(96, 0, 27, H, cross) + rect(0, 88, W, 25, cross);
}

// The Union Jack, scaled into a w × h box at the top left.
function unionJack(w = W, h = H) {
  const s = `transform="scale(${w / W} ${h / H})"`;
  return `<g ${s}>` + rect(0, 0, W, H, '#012169') +
    `<path d="M0,0 L300,200 M300,0 L0,200" stroke="#fff" stroke-width="40"/>` +
    `<path d="M0,0 L300,200 M300,0 L0,200" stroke="#C8102E" stroke-width="13"/>` +
    `<path d="M150,0 V200 M0,100 H300" stroke="#fff" stroke-width="67"/>` +
    `<path d="M150,0 V200 M0,100 H300" stroke="#C8102E" stroke-width="40"/></g>`;
}

const FLAGS = {
  France: () => svg(stripes(['#0055A4', '#FFFFFF', '#EF4135'], false)),
  Italy: () => svg(stripes(['#009246', '#FFFFFF', '#CE2B37'], false)),
  Ireland: () => svg(stripes(['#169B62', '#FFFFFF', '#FF883E'], false)),
  Belgium: () => svg(stripes(['#000000', '#FDDA24', '#EF3340'], false)),
  Romania: () => svg(stripes(['#002B7F', '#FCD116', '#CE1126'], false)),
  Nigeria: () => svg(stripes(['#008751', '#FFFFFF', '#008751'], false)),
  Germany: () => svg(stripes(['#000000', '#DD0000', '#FFCE00'], true)),
  Russia: () => svg(stripes(['#FFFFFF', '#0039A6', '#D52B1E'], true)),
  Austria: () => svg(stripes(['#C8102E', '#FFFFFF', '#C8102E'], true)),
  Hungary: () => svg(stripes(['#CD2A3E', '#FFFFFF', '#436F4D'], true)),
  Lithuania: () => svg(stripes(['#FDB913', '#006A44', '#C1272D'], true)),
  Estonia: () => svg(stripes(['#0072CE', '#000000', '#FFFFFF'], true)),
  Poland: () => svg(stripes(['#FFFFFF', '#DC143C'], true)),
  Ukraine: () => svg(stripes(['#0057B7', '#FFD700'], true)),
  Spain: () => svg(stripes(['#AA151B', '#F1BF00', '#AA151B'], true, [1, 2, 1])),
  Colombia: () => svg(stripes(['#FCD116', '#003893', '#CE1126'], true, [2, 1, 1])),
  Thailand: () => svg(stripes(['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], true, [1, 1, 2, 1, 1])),
  Japan: () => svg(rect(0, 0, W, H, '#FFFFFF') + circle(150, 100, 60, '#BC002D')),
  Bangladesh: () => svg(rect(0, 0, W, H, '#006A4E') + circle(135, 100, 60, '#F42A41')),
  Switzerland: () => svg(rect(0, 0, W, H, '#0b3d2e') + rect(50, 0, 200, 200, '#DA291C') +
    rect(137.5, 40, 25, 120, '#FFFFFF') + rect(90, 87.5, 120, 25, '#FFFFFF')),
  Denmark: () => svg(nordic('#C8102E', '#FFFFFF')),
  Sweden: () => svg(nordic('#006AA7', '#FECC02')),
  Finland: () => svg(nordic('#FFFFFF', '#002F6C')),
  Norway: () => svg(nordicBordered('#BA0C2F', '#FFFFFF', '#00205B')),
  Iceland: () => svg(nordicBordered('#02529C', '#FFFFFF', '#DC1E35')),
  Greece: () => {
    let out = '';
    for (let i = 0; i < 9; i++) out += rect(0, (i * H) / 9, W, H / 9 + 0.5, i % 2 ? '#FFFFFF' : '#0D5EAF');
    out += rect(0, 0, 111, 111, '#0D5EAF') + rect(44.4, 0, 22.2, 111, '#FFFFFF') + rect(0, 44.4, 111, 22.2, '#FFFFFF');
    return svg(out);
  },
  'United Kingdom': () => svg(unionJack()),
  USA: () => {
    let out = '';
    for (let i = 0; i < 13; i++) out += rect(0, (i * H) / 13, W, H / 13 + 0.5, i % 2 ? '#FFFFFF' : '#B22234');
    out += rect(0, 0, 120, (7 * H) / 13, '#3C3B6E');
    // 50 stars: 9 rows, alternating 6 and 5 stars.
    for (let row = 0; row < 9; row++) {
      const count = row % 2 ? 5 : 6;
      for (let i = 0; i < count; i++) {
        const x = 10 + (row % 2 ? 10 : 0) + i * 20;
        out += star(x, 7 + row * 10.8, 4.2, '#FFFFFF');
      }
    }
    return svg(out);
  },
  // Canada: the maple leaf as one polygon. Only the left half is written out;
  // the right half is the same points mirrored (x → 300 − x).
  Canada: () => {
    const left = [[138, 45], [124, 38], [128, 74], [110, 58], [104, 68], [86, 64], [94, 88], [86, 92], [118, 118], [114, 130], [145, 124]];
    const right = left.map(([x, y]) => [300 - x, y]);
    // Clockwise: top tip → down the right side → stem → up the left side.
    const leaf = [[150, 22], ...right, [155, 124], [155, 162], [145, 162], ...left.slice().reverse()];
    return svg(rect(0, 0, W, H, '#D52B1E') + rect(75, 0, 150, H, '#FFFFFF') +
      `<polygon points="${leaf.map((p) => p.join(',')).join(' ')}" fill="#D52B1E"/>`);
  },
  China: () => svg(rect(0, 0, W, H, '#EE1C25') + star(50, 50, 30, '#FFFF00') +
    star(100, 20, 10, '#FFFF00', 5, 150) + star(120, 40, 10, '#FFFF00', 5, 170) +
    star(120, 70, 10, '#FFFF00', 5, 200) + star(100, 90, 10, '#FFFF00', 5, 220)),
  Vietnam: () => svg(rect(0, 0, W, H, '#DA251D') + star(150, 100, 60, '#FFFF00')),
  Turkey: () => svg(rect(0, 0, W, H, '#E30A17') + circle(105, 100, 50, '#FFFFFF') + circle(118, 100, 40, '#E30A17') +
    star(170, 100, 25, '#FFFFFF', 5, 180)),
  Pakistan: () => svg(rect(0, 0, W, H, '#01411C') + rect(0, 0, 75, H, '#FFFFFF') +
    circle(190, 105, 55, '#FFFFFF') + circle(205, 92, 50, '#01411C') + star(230, 70, 18, '#FFFFFF', 5, -60)),
  Brazil: () => svg(rect(0, 0, W, H, '#009C3B') +
    `<polygon points="25,100 150,17 275,100 150,183" fill="#FFDF00"/>` + circle(150, 100, 52, '#002776') +
    `<path d="M99,92 Q150,78 201,112" stroke="#FFFFFF" stroke-width="9" fill="none"/>`),
  Argentina: () => {
    let rays = '';
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      rays += `<line x1="${150 + 14 * Math.cos(a)}" y1="${100 + 14 * Math.sin(a)}" x2="${150 + 26 * Math.cos(a)}" y2="${100 + 26 * Math.sin(a)}" stroke="#F6B40E" stroke-width="4"/>`;
    }
    return svg(stripes(['#74ACDF', '#FFFFFF', '#74ACDF'], true) + rays + circle(150, 100, 15, '#F6B40E'));
  },
  India: () => {
    let spokes = '';
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      spokes += `<line x1="150" y1="100" x2="${150 + 27 * Math.cos(a)}" y2="${100 + 27 * Math.sin(a)}" stroke="#000080" stroke-width="1.5"/>`;
    }
    return svg(stripes(['#FF9933', '#FFFFFF', '#138808'], true) +
      `<circle cx="150" cy="100" r="28" fill="none" stroke="#000080" stroke-width="4"/>` + spokes + circle(150, 100, 5, '#000080'));
  },
  Jamaica: () => svg(rect(0, 0, W, H, '#000000') +
    `<polygon points="0,0 300,0 150,100" fill="#009B3A"/><polygon points="0,200 300,200 150,100" fill="#009B3A"/>` +
    `<path d="M0,0 L300,200 M300,0 L0,200" stroke="#FED100" stroke-width="28"/>`),
  Australia: () => svg(rect(0, 0, W, H, '#012169') + unionJack(150, 100) +
    star(75, 150, 24, '#FFFFFF', 7) + star(225, 172, 12, '#FFFFFF', 7) + star(180, 92, 12, '#FFFFFF', 7) +
    star(225, 35, 12, '#FFFFFF', 7) + star(265, 80, 12, '#FFFFFF', 7) + star(245, 112, 6, '#FFFFFF', 5)),
  'New Zealand': () => {
    const redStar = (x, y, r) => star(x, y, r + 3, '#FFFFFF') + star(x, y, r, '#C8102E');
    return svg(rect(0, 0, W, H, '#012169') + unionJack(150, 100) +
      redStar(225, 165, 13) + redStar(190, 92, 11) + redStar(225, 42, 11) + redStar(262, 80, 9));
  },
  Israel: () => svg(rect(0, 0, W, H, '#FFFFFF') + rect(0, 20, W, 30, '#0038B8') + rect(0, 150, W, 30, '#0038B8') +
    `<polygon points="150,58 186,121 114,121" fill="none" stroke="#0038B8" stroke-width="7"/>` +
    `<polygon points="150,142 186,79 114,79" fill="none" stroke="#0038B8" stroke-width="7"/>`),
  'Czech Republic': () => svg(stripes(['#FFFFFF', '#D7141A'], true) + `<polygon points="0,0 150,100 0,200" fill="#11457E"/>`),
  Cuba: () => {
    let out = '';
    for (let i = 0; i < 5; i++) out += rect(0, (i * H) / 5, W, H / 5 + 0.5, i % 2 ? '#FFFFFF' : '#002A8F');
    return svg(out + `<polygon points="0,0 173,100 0,200" fill="#CF142B"/>` + star(58, 100, 30, '#FFFFFF'));
  },
  Chile: () => svg(stripes(['#FFFFFF', '#D52B1E'], true) + rect(0, 0, 100, 100, '#0039A6') + star(50, 50, 22, '#FFFFFF')),
  'South Africa': () => svg(rect(0, 0, W, 100, '#E03C31') + rect(0, 100, W, 100, '#001489') +
    `<path d="M0,0 L125,100 L0,200 M125,100 L300,100" stroke="#FFFFFF" stroke-width="66" fill="none"/>` +
    `<path d="M0,0 L125,100 L0,200 M125,100 L300,100" stroke="#007749" stroke-width="40" fill="none"/>` +
    `<polygon points="0,38 78,100 0,162" fill="#FFB612"/><polygon points="0,56 55,100 0,144" fill="#000000"/>`),
  Qatar: () => {
    // White band with 9 zigzag points into the maroon.
    let points = '0,0 80,0';
    for (let i = 0; i < 9; i++) points += ` 110,${(i + 0.5) * (H / 9)} 80,${(i + 1) * (H / 9)}`;
    points += ' 0,200';
    return svg(rect(0, 0, W, H, '#8A1538') + `<polygon points="${points}" fill="#FFFFFF"/>`);
  },
};

module.exports = { FLAGS };
