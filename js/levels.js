// ステージデータ。x=左端, y=上面の高さ, w=幅。単位はおよそ「パグ1匹ぶん」。
const solid = (kind, x, y, w, h = 0.5, extra = {}) => ({ kind, x, y, w, h, ...extra });
const floor = (x, w, y = 0) => solid('floor', x, y, w, 7 + y);
const book = (x, y, w, h = y) => solid('book', x, y, w, h);
const block = (x, y, w = 2, h = 1.6) => solid('block', x, y, w, h);
const shelf = (x, y, w) => solid('shelf', x, y, w, 0.35, { oneway: true });
const cushion = (x, w = 3, y = 0.8) => solid('cushion', x, y, w, 0.8, { bouncy: true });
const box = (x, y = 1.6) => solid('box', x, y, 1.6, 1.6, { breakable: true });
const tray = (x, y, w, ax, ay, T, ph = 0) => solid('tray', x, y, w, 0.35, { oneway: true, move: { ax, ay, T, ph } });
const row = (x, y, n, gap = 1.3) => Array.from({ length: n }, (_, i) => [x + i * gap, y]);
const arc = (x, y, w, n = 5, h = 1.8) => Array.from({ length: n }, (_, i) => {
  const k = i / (n - 1); return [x + k * w, y + Math.sin(k * Math.PI) * h];
});
const bot = (x0, x1, y = 0) => ({ type: 'bot', x0, x1, y });
const dust = (x0, x1, y = 0) => ({ type: 'dust', x0, x1, y });
const moth = (x0, x1, y) => ({ type: 'moth', x0, x1, y });

export const LEVELS = [
  {
    name: 'ひだまりリビング', theme: 'living', start: 3, goal: 131, end: 138,
    solids: [
      floor(-6, 28), book(14, 1.2, 3), floor(25, 15), block(29, 1.6), block(31, 3.2, 2, 3.2), shelf(34.5, 4.8, 5),
      floor(44, 26), cushion(47), shelf(52, 6, 7), box(60),
      book(72.5, 1, 2.5, 7), book(77, 2.2, 2.5, 8), floor(82, 22), box(91), box(91, 3.2), shelf(92.6, 3.4, 5),
      tray(107.5, 0.6, 3, 2.6, 0, 5), floor(114, 26), book(119, 1.2, 3), book(120.2, 2.2, 1.8, 1),
    ],
    tacks: [[98.5, 0, 2]], steam: [],
    enemies: [bot(17.5, 21.5), dust(35, 39), bot(51, 58.5), dust(84, 89), bot(114.8, 118.2), bot(123, 128)],
    checkpoints: [[65, 0], [102, 0]],
    biscuits: [...row(7, .7, 4), ...arc(21.6, 1.6, 3.8), ...row(35, 5.5, 3), ...arc(39.6, 1.6, 4.8), ...row(53, 6.7, 3),
      [73.7, 1.8], [78.2, 3], ...row(84, .7, 4), ...arc(96.8, 1.4, 5), ...arc(105, 2.3, 8), ...row(123, 2.2, 4)],
    balls: [[38.4, 5.6], [57.5, 6.8], [95, .8]],
  },
  {
    name: 'ゆげゆげキッチン', theme: 'kitchen', start: 3, goal: 143, end: 150,
    solids: [
      floor(-6, 22), block(10, 1.6), shelf(18.5, 1.6, 2.5), shelf(23, 3, 2.5), floor(28, 14), shelf(35.5, 6.4, 6),
      floor(46, 6), tray(54.5, .5, 3, 0, 2.6, 5), floor(60, 18, 3), box(66, 4.6), book(72, 4.6, 2, 1.6),
      shelf(80.5, 1.4, 2.5), cushion(85, 3, -1), shelf(90, 4.6, 7), floor(99, 17), block(106, 1.6), block(108, 3.2, 2, 3.2),
      tray(118.5, 1, 2.6, 2, 0, 4.4), tray(125, 2.4, 2.6, 0, 2, 4.4, 1.5), floor(130, 22), box(133), box(133, 3.2), box(134.6),
    ],
    tacks: [[12.6, 0, 1.6], [75, 3, 1.6], [111, 0, 2]],
    steam: [[31, 0, 2, 7.5], [103, 0, 2, 7]],
    enemies: [dust(5.5, 9), bot(35, 41), dust(47.5, 51), bot(61, 65.5, 3), dust(68, 71.5, 3), bot(91, 96, 4.6), bot(112.8, 115.5), dust(137, 141)],
    checkpoints: [[48, 0], [101, 0]],
    biscuits: [...row(5, .7, 3), ...arc(10, 2.4, 4), [19.7, 2.4], [24.2, 3.8], ...[1, 2.5, 4, 5.5].map(y => [32, y]), ...row(36.5, 7.1, 3),
      ...arc(41.5, 1.5, 5), ...row(61, 3.7, 3), [81.7, 2.2], [86.5, 2], [86.5, 4], ...row(91, 5.3, 4), ...[1, 2.5, 4, 5.5].map(y => [104, y]),
      ...arc(116, 2, 6), ...row(137, .7, 3)],
    balls: [[40.4, 7.2], [56, 6.4], [109, 6.6]],
  },
  {
    name: 'まよなか屋根裏', theme: 'attic', start: 3, goal: 157, end: 164,
    solids: [
      floor(-6, 20), box(9), floor(18, 5, 1), floor(27, 5, 2), shelf(28, 5, 4), tray(35, 2, 2.6, 0, 2.4, 4.6), shelf(40, 5.2, 6), shelf(48.5, 3.4, 3),
      floor(54, 14), cushion(58), shelf(62, 6.2, 5), box(65), tray(71, .8, 2.6, 2.2, 0, 4.6), tray(78.5, 2, 2.6, 2.2, 0, 4.6, 3.1),
      floor(85, 9, 2), book(91, 3.6, 2, 1.6), shelf(96.5, 4, 2.2), shelf(101, 2.4, 2.2), floor(106, 58),
      shelf(127, 2.8, 4), shelf(135, 2.8, 4), solid('gate', 145, 12, 1.4, 12, { gate: true }),
    ],
    tacks: [[21, 1, 1.4], [56, 0, 1.2], [88, 2, 1.6], [111, 0, 2]],
    steam: [],
    enemies: [bot(12, 13.6), dust(28, 31, 2), moth(41, 45, 6.3), dust(62, 64.4), moth(73, 79, 4.4), bot(85.8, 87.4, 2), moth(97, 102, 5.6), dust(107, 110)],
    boss: { x: 141, left: 122.5, right: 144.8, wake: 125 },
    checkpoints: [[55, 0], [86, 2], [119, 0]],
    biscuits: [...row(4, .7, 3), ...arc(13.5, 2, 5), ...arc(22.5, 3, 5), ...row(41, 6, 4), [50, 4.2], ...row(62.5, 7, 3), ...arc(68.5, 2, 6),
      [80, 3.4], [97.6, 4.8], [102.1, 3.2], ...arc(109.6, 1.4, 4.8), [128, 3.6], [130, 3.6], [136, 3.6], [138, 3.6], ...row(149, .7, 4)],
    balls: [[29, 5.9], [66.2, 7], [92, 6.8]],
  },
];
