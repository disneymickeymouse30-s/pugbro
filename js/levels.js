// ステージデータ。x=左端, y=上面の高さ, w=幅。単位はおよそ「パグ1匹ぶん」。
const solid = (kind, x, y, w, h = 0.5, extra = {}) => ({ kind, x, y, w, h, ...extra });
const floor = (x, w, y = 0) => solid('floor', x, y, w, 7 + y);
const book = (x, y, w, h = y) => solid('book', x, y, w, h);
const block = (x, y, w = 2, h = 1.6) => solid('block', x, y, w, h);
const shelf = (x, y, w) => solid('shelf', x, y, w, 0.35, { oneway: true });
const cushion = (x, w = 3, y = 0.8) => solid('cushion', x, y, w, 0.8, { bouncy: true });
const box = (x, y = 1.6) => solid('box', x, y, 1.6, 1.6, { breakable: true });
const tray = (x, y, w, ax, ay, T, ph = 0) => solid('tray', x, y, w, 0.35, { oneway: true, move: { ax, ay, T, ph } });
const wet = s => ({ ...s, slip: true });                          // 石けんですべる床
const bubble = (x, y, ay = 1, T = 4, ph = 0) => solid('bubble', x, y, 2, 0.5, { oneway: true, bouncy: true, move: { ax: 0, ay, T, ph } });
const leaf = (x, y, w = 2.8) => solid('leaf', x, y, w, 0.3, { oneway: true, falls: true });   // 乗ると少しして落ちる葉っぱ
const belt = (x, y, w, v) => solid('belt', x, y, w, 0.6, { belt: v });                       // ベルトコンベア
const row = (x, y, n, gap = 1.3) => Array.from({ length: n }, (_, i) => [x + i * gap, y]);
const arc = (x, y, w, n = 5, h = 1.8) => Array.from({ length: n }, (_, i) => {
  const k = i / (n - 1); return [x + k * w, y + Math.sin(k * Math.PI) * h];
});
const bot = (x0, x1, y = 0) => ({ type: 'bot', x0, x1, y });
const dust = (x0, x1, y = 0) => ({ type: 'dust', x0, x1, y });
const moth = (x0, x1, y) => ({ type: 'moth', x0, x1, y });
const hanger = (x, y, w = 2.8, A = .45, T = 4.6, ph = 0) => solid('hanger', x, y, w, 0.35, { oneway: true, move: { swing: A, R: 7, T, ph } });  // ふりこ
const lantern = (x, y, ph = 0, w = 2.8) => solid('lantern', x, y, w, 0.4, { oneway: true, blink: { T: 4, on: 2.7, ph } });   // ついている間だけ乗れる
const sock = (x0, x1, y = 0) => ({ type: 'sock', x0, x1, y });
const snowball = (x0, x1, y = 0) => ({ type: 'snowball', x0, x1, y });
const crow = (x0, x1, y) => ({ type: 'crow', x0, x1, y });
const duck = (x0, x1, y = 0) => ({ type: 'duck', x0, x1, y });
const burr = (x0, x1, y = 0) => ({ type: 'burr', x0, x1, y });       // 踏むと痛い。ダッシュで倒す
const mouse = (x0, x1, y = 0) => ({ type: 'mouse', x0, x1, y });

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
    boss: { kind: 'vacuum', name: '大そうじ機ゴーゴー', hint: '目を回したら踏もう', x: 141, left: 122.5, right: 144.8, wake: 125 },
    checkpoints: [[55, 0], [86, 2], [119, 0]],
    biscuits: [...row(4, .7, 3), ...arc(13.5, 2, 5), ...arc(22.5, 3, 5), ...row(41, 6, 4), [50, 4.2], ...row(62.5, 7, 3), ...arc(68.5, 2, 6),
      [80, 3.4], [97.6, 4.8], [102.1, 3.2], ...arc(109.6, 1.4, 4.8), [128, 3.6], [130, 3.6], [136, 3.6], [138, 3.6], ...row(149, .7, 4)],
    balls: [[29, 5.9], [66.2, 7], [92, 6.8]],
  },
  {
    name: 'あわあわバスルーム', theme: 'bath', hint: 'ぬれた床はすべるよ。あわに乗ると大ジャンプ！', start: 3, goal: 149, end: 156,
    solids: [
      floor(-6, 20), wet(floor(17.5, 13)), shelf(24, 3, 4), bubble(33, .6), bubble(38, 1.4, 1.2, 4.6, 1), floor(43, 13, 2), shelf(47, 8, 5), cushion(50, 3, 2.8),
      wet(floor(59, 16)), box(66), shelf(69, 3, 4), tray(79, .8, 3, 0, 1.8, 5), floor(84, 12, 1), bubble(98.5, .8, 1, 4), bubble(103.5, 2.2, 1, 4, 2), shelf(107.5, 5.6, 5),
      wet(floor(113, 18)), box(122), box(122, 3.2), tray(135, .6, 3, 1.8, 0, 4.6), floor(140, 18),
    ],
    tacks: [[53.5, 2, 1.4], [91.5, 1, 1.6]], steam: [[86, 1, 2, 6.5]],
    enemies: [duck(8, 12.5), duck(20, 23.5), duck(44, 49, 2), duck(61, 65), bot(69, 73), moth(100, 105, 6.4), duck(115, 120), dust(125, 129), duck(141.5, 146)],
    checkpoints: [[45, 2], [85, 1], [114, 0]],
    biscuits: [...row(5, .7, 3), ...arc(13.6, 1.6, 4.4), ...row(24.7, 3.8, 3), ...arc(31, 3, 11, 7, 3.4), ...row(48, 8.8, 3), ...arc(56, 2.6, 3.6), ...row(69.8, 3.8, 3),
      ...[2.5, 4, 5.5].map(y => [87, y]), ...arc(97, 3.4, 9, 6, 3), ...row(115, .7, 4), ...arc(131, 1.8, 9), ...row(143, .7, 3)],
    balls: [[51.3, 9], [88.6, 7.2], [111.6, 6.5]],
  },
  {
    name: 'ぽかぽかガーデン', theme: 'garden', hint: 'トゲトゲのいがぐりは踏めない。ダッシュでたおそう！', start: 3, goal: 157, end: 164,
    solids: [
      floor(-6, 22), block(9, 1.6), leaf(18, .8), leaf(22.5, 2), leaf(27, 1.2), floor(31.5, 14), shelf(37, 3, 3), shelf(41, 5.6, 4),
      floor(48.5, 8, 1.4), leaf(59, 2.4), leaf(63.5, 3.6), shelf(68, 4.8, 3.5), floor(72.5, 17), shelf(83.5, 6.2, 4.5),
      tray(93, 1, 2.8, 2, 0, 5), leaf(99.5, 2), leaf(104, 3.2), leaf(108.5, 2), floor(113, 15, 1), box(119, 2.6), box(119, 4.2), cushion(124, 3, 1.8), shelf(127.5, 7, 4),
      leaf(133.5, 4.6), leaf(138, 3), floor(142, 23),
    ],
    tacks: [[53, 1.4, 1.4], [76, 0, 1.6]], steam: [[80, 0, 2, 7]],
    enemies: [burr(12, 15.4), burr(33, 36.4), moth(38, 44, 4.4), dust(50, 52.4, 1.4), burr(77.8, 79.8), burr(83.5, 88.5), moth(100, 109, 5), burr(114.6, 118.4, 1), dust(121, 123.4, 1), burr(145, 153)],
    checkpoints: [[32.5, 0], [73.8, 0], [114, 1]],
    biscuits: [...row(5, .7, 3), ...arc(16.5, 2, 13, 8, 1.8), ...row(41.8, 6.4, 3), ...arc(45.6, 2, 3.4), ...arc(57.4, 3.2, 8, 6, 2.4), ...[1.5, 3, 4.5, 6].map(y => [81, y]),
      ...row(84.2, 7, 3), ...arc(90, 1.8, 7), ...arc(99, 3.4, 12, 7, 1.6), ...row(115, 1.7, 3), ...arc(134, 5.6, 6, 5, .6), ...row(147, 2.6, 4)],
    balls: [[44, 6.6], [87.4, 7.2], [130.8, 8]],
  },
  {
    name: 'きらきらおもちゃ部屋', theme: 'toy', hint: 'ベルトコンベアの矢印に気をつけて！', start: 3, goal: 175, end: 182,
    solids: [
      floor(-6, 20), block(10, 1.6), belt(17, .6, 7, 3), belt(27, 1.6, 7, -3), floor(37, 15), block(43, 1.6), block(45, 3.2, 2, 3.2), shelf(48, 5.8, 4.5),
      tray(56, 1, 2.6, 0, 2.4, 4.6), belt(61, 3, 9, -3.5), floor(73, 13, 1), box(80, 2.6), box(80, 4.2), box(81.6, 2.6), leaf(88.5, 2.4), belt(93, 3.4, 6, 4), leaf(103, 4), shelf(107.5, 5, 4),
      cushion(114, 3, 0), floor(119, 9, 3), tray(131.5, 3, 2.8, 1.8, 0, 4.4), floor(137, 46),
      shelf(147, 2.8, 3.5), shelf(158.5, 2.8, 3.5), solid('gate', 167, 12, 1.4, 12, { gate: true }),
    ],
    tacks: [[41, 0, 1.4], [77, 1, 1.4], [123, 3, 1.4]], steam: [],
    enemies: [mouse(12.6, 13.6), mouse(38.2, 40.4), moth(48, 53, 7), dust(64, 68, 3), mouse(83.6, 85.4, 1), moth(94, 99, 5.4), burr(109, 110.6, 5), mouse(125, 127.4, 3)],
    boss: { kind: 'robot', name: 'ぜんまいロボ・ガチャン', hint: '着地の衝撃はジャンプでよけて、ぜんまいが切れたら踏もう', x: 160, left: 144.5, right: 166.8, wake: 147 },
    checkpoints: [[38, 0], [74.2, 1], [120, 3], [140, 0]],
    biscuits: [...row(5, .7, 3), ...arc(14, 2, 4), ...row(18, 1.4, 4), ...row(28, 2.4, 4), ...row(49, 6.6, 3), ...row(63, 3.8, 5), ...arc(70, 3.6, 4),
      ...row(94, 4.2, 4), ...row(108, 5.8, 3), [115.5, 2], [115.5, 4], [115.5, 5.6], ...arc(128, 4, 8), [148, 3.6], [149.6, 3.6], [159.5, 3.6], [161, 3.6], ...row(169.5, .7, 3)],
    balls: [[51.8, 6.8], [82.4, 5.4], [106, 8.2]],
  },
  {
    name: 'ふわふわクローゼット', theme: 'closet', hint: 'ゆれるハンガーは、近づいたときに飛びのろう！', start: 3, goal: 158, end: 165,
    solids: [
      floor(-6, 21), box(9), hanger(19.5, .8), floor(27, 11), cushion(30), shelf(33, 6, 5), hanger(42, 1), hanger(49.5, 2.2, 2.8, .45, 4.6, 1.6),
      floor(56, 13, 2), book(62, 3.4, 3, 1.4), shelf(66, 6, 4), hanger(74, 2.6), shelf(80.5, 4.4, 3), hanger(88, 3, 2.8, .5, 5), floor(95, 14, 1), box(101, 2.6), box(101, 4.2), box(102.6, 2.6),
      cushion(110.5, 3, 0), shelf(114.5, 5.4, 4), hanger(122.5, 4), hanger(130, 2.8, 2.8, .45, 4.6, 2.4), floor(137, 30), block(146, 1.6),
    ],
    tacks: [[59, 2, 1.4], [106, 1, 1.4]], steam: [],
    enemies: [sock(5.6, 8), dust(12, 14), sock(33.5, 37), sock(65.6, 68.4, 2), bot(67, 69, 6), moth(81, 87, 6.4), sock(97, 100, 1), dust(115, 118, 5.4), moth(121, 130, 6.6), sock(140, 145), bot(148.4, 154)],
    checkpoints: [[57.4, 2], [96, 1], [138.4, 0]],
    biscuits: [...row(4.5, .7, 3), ...arc(16, 2, 10, 6, 1.6), ...row(33.8, 6.8, 3), ...arc(39, 2, 16, 8, 2), ...row(62.4, 4.2, 2), ...arc(70, 3.6, 9, 5), ...row(81, 5.2, 2), ...arc(85, 4.6, 8, 5),
      ...row(97, 1.8, 3), ...row(115, 6.2, 3), ...arc(120, 5.4, 14, 7), ...row(149, .7, 4)],
    balls: [[37.2, 6.9], [69.3, 7], [111.9, 7.4]],
  },
  {
    name: 'しんしん雪の庭', theme: 'snow', hint: '風にのれば遠くまで飛べる！ 氷の上はすべるよ', start: 3, goal: 163, end: 170,
    solids: [
      floor(-6, 23), block(11, 1.6), floor(27.5, 13), shelf(34, 3, 3), shelf(37.5, 5.8, 4), wet(floor(45, 14, 1)), leaf(62, 2.4), leaf(66.5, 3.6),
      floor(71, 12, 2), box(76, 3.6), floor(94, 13), cushion(98), shelf(101.5, 6.4, 4.5), tray(111, 1, 2.8, 0, 2, 4.6), wet(floor(116, 15, 1.4)), leaf(134, 2.6), shelf(138.5, 4.2, 4),
      floor(151, 21), box(156),
    ],
    wind: [[17, -1, 10.5, 7, 4], [83, -1, 11, 9, 5], [118, 1.4, 11, 6, -3.5], [142.5, -1, 8.5, 10, 5]],
    tacks: [[80, 2, 1.4], [104, 0, 1.4]], steam: [],
    enemies: [snowball(5.5, 10), snowball(29, 33.5), moth(37, 42, 4.2), snowball(47, 57, 1), burr(72.8, 75, 2), snowball(95.6, 97.6), dust(102, 105, 6.4), snowball(119, 129, 1.4), crow(134, 142, 6.6), snowball(152.4, 155)],
    checkpoints: [[46.4, 1], [72, 2], [117.4, 1.4]],
    biscuits: [...row(5, .7, 3), ...arc(16.4, 1.8, 11, 7, 2.2), ...row(38, 6.6, 3), ...row(48, 1.8, 5, 2), ...arc(60, 3.4, 9, 6), ...arc(82.6, 3.4, 11.6, 8, 2.2), ...row(102, 7.2, 3),
      ...row(120, 2.2, 5, 2), ...row(139, 5, 3), ...arc(143, 5, 8.5, 6, 1.6), ...row(158.4, .7, 2)],
    balls: [[41, 6.8], [88.4, 7.2], [105.4, 7.4]],
  },
  {
    name: 'ゆうやけ大屋根', theme: 'roof', hint: 'ちょうちんは消えると乗れないよ。ついている間に進もう！', start: 3, goal: 187, end: 194,
    solids: [
      floor(-6, 21), block(10, 1.6), lantern(18, 1), lantern(22.5, 2.2, 1.3), floor(27.5, 11, 1), shelf(33, 4.4, 4), lantern(41, 1.8), lantern(45.5, 3.2, 1.3), lantern(50, 4.4, 2.6),
      floor(55, 14, 2), box(61, 3.6), box(61, 5.2), cushion(65, 3, 2.8), shelf(68.5, 8.4, 4), hanger(75, 2.4), leaf(81, 3), leaf(85.5, 4.2), floor(90, 12), belt(104.5, 1.2, 6, -3), lantern(113, 2.4), lantern(117.5, 3.6, 1.3),
      floor(122.5, 11, 2), tray(137, 2, 2.8, 1.8, 0, 4.6), floor(143, 52), shelf(157, 2.8, 3.5), shelf(168.5, 2.8, 3.5), solid('gate', 178, 14, 1.4, 14, { gate: true }),
    ],
    wind: [[110.5, 1, 12, 8, 2.5]],
    tacks: [[37, 1, 1.4], [58, 2, 1.4], [128, 2, 1.4]], steam: [[94, 0, 2, 7]],
    enemies: [sock(5.6, 9), crow(18, 26, 5), bot(30, 35, 1), crow(42, 51, 7), burr(62.8, 64.8, 2), dust(69, 72, 8.4), crow(80, 88, 6.8), mouse(97, 101), crow(113, 120, 6.6), sock(124, 127.4, 2), burr(129.8, 133, 2)],
    boss: { kind: 'crow', name: 'カーカー大将', hint: '急降下をよけよう。つかれて地面に下りたら踏むチャンス', x: 170, left: 153.5, right: 177.8, wake: 156 },
    checkpoints: [[28.6, 1], [56.4, 2], [91.2, 0], [123.6, 2], [146, 0]],
    biscuits: [...row(4.5, .7, 3), ...arc(16.5, 2.4, 10, 6, 1.4), ...row(33.8, 5.2, 3), ...arc(41, 3.4, 12, 7, 2.2), ...row(69, 9.2, 3), ...arc(74, 4, 14, 8, 1.8), ...[1.5, 3, 4.5].map(y => [95, y]),
      ...row(105, 2, 4), ...arc(112, 4.2, 9, 5), ...arc(134, 3, 8, 5), [158, 3.6], [159.6, 3.6], [169.5, 3.6], [171, 3.6], ...row(181, .7, 3)],
    balls: [[51.4, 7.4], [71.8, 9.4], [95, 7.4]],
  },
];
