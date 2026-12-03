// Chú mèo đen pixel, vẽ bằng SVG từ bản đồ điểm ảnh.
// # thân, Y mắt, P mũi, H mắt cười (khi vui), W lông trắng ở ngực
const MAPS = {
  idle: [
    '..#........#....',
    '..##......##....',
    '..##########....',
    '..##########....',
    '..#YY####YY#....',
    '..#YY####YY#....',
    '..####PP####....',
    '...########.....',
    '...###WW###...##',
    '..####WW####..#.',
    '..##########.##.',
    '..###########...',
    '..##.##..##.##..',
  ],
  happy: [
    '..#........#....',
    '..##......##....',
    '..##########....',
    '..##########....',
    '..#H#H##H#H#....',
    '..##H####H##....',
    '..####PP####....',
    '...########.....',
    '...###WW###...##',
    '..####WW####..#.',
    '..##########.##.',
    '..###########...',
    '..##.##..##.##..',
  ],
};
const COLORS = { '#': '#1d1a2b', Y: '#ffd23f', P: '#ff8fa3', H: '#ffd23f', W: '#f4efe6' };

export const catSvg = (mood = 'idle', size = 64) => {
  const map = MAPS[mood] || MAPS.idle;
  let rects = '';
  map.forEach((row, y) => [...row].forEach((c, x) => {
    if (COLORS[c]) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${COLORS[c]}"/>`;
  }));
  return `<svg class="cat" viewBox="0 0 16 13" width="${size}" height="${Math.round(size * 13 / 16)}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
};

export const CAT_MAP = MAPS.idle;
export const CAT_COLORS = COLORS;
