// Level definitions for Bounce 3D.
// Coordinates: x grows right, y grows UP (y = 0 is the bottom row).
// Rows y = 0..1 are ground, row y = H-1 is the ceiling; x = 0 and x = W-1 are walls.
//
// Tile legend
//   '#' solid block        'b' bouncy block (hold JUMP on landing for a super bounce)
//   '^' floor spikes       'v' ceiling spikes
//   '*' spring pad         'o' ring (collect all to open the portal)
//   'C' checkpoint         '+' extra life
//   'S' start              'E' exit portal
//   'h' low slab: fills the top of its tile (no ball fits under it)
//   'P' air pump: inflates the ball to BIG (floats in water, jumps higher, too wide for 1-tile gaps)
//   The normal ball sinks in water; only the big ball floats and can jump from the surface.
//   'H' fake brick: looks solid, but the ball passes through (hides secrets)
//   'L' secret lever: hidden inside a fake brick. Touch it to enter the bonus pinball table.
// Helpers: water(x1, y1, x2, y2) fills a water area (it can overlap other tiles),
//          blower(x, y, h) puts a fan that blows the ball up h tiles,
//          mover(x, y, axis, amplitude, speed, phase) adds a spiky spider,
//          magnet(x1, y1, x2, y2) makes a magnetic field (tiny hops only), flood() fills the level with water,
//          pyramid(cx, y0, h, stepWidth) / ipyramid(...) build triangle shapes. Meta flag underwater: true = bluish fog.

function make(meta, build) {
  const { W, H } = meta;
  const grid = [];
  const water = [];
  const magnets = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      row.push(y <= 1 || y === H - 1 || x === 0 || x === W - 1 ? '#' : ' ');
    }
    grid.push(row);
    water.push(new Array(W).fill(false));
    magnets.push(new Array(W).fill(false));
  }
  const movers = [], blowers = [];
  const inb = (x, y) => x >= 0 && x < W && y >= 0 && y < H;
  const api = {
    set(x, y, c) { if (inb(x, y)) grid[y][x] = c; },
    rect(x1, y1, x2, y2, c = '#') {
      for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) api.set(x, y, c);
    },
    pit(x1, x2) { api.rect(x1, 0, x2, 1, ' '); },
    spikes(x1, x2, y = 2) { api.rect(x1, y, x2, y, '^'); },
    ceilSpikes(x1, x2, y) { api.rect(x1, y, x2, y, 'v'); },
    rings(...pts) { for (const [x, y] of pts) api.set(x, y, 'o'); },
    mover(x, y, axis = 'x', amp = 2, speed = 2, phase = 0) { movers.push({ x, y, axis, amp, speed, phase }); },
    water(x1, y1, x2, y2) {
      for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (inb(x, y)) water[y][x] = true;
    },
    // magnetic field: only tiny hops inside it
    magnet(x1, y1, x2, y2) {
      for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (inb(x, y)) magnets[y][x] = true;
    },
    // flood the whole level (underwater levels)
    flood() { api.water(1, 1, W - 2, H - 2); },
    // stepped pyramid: h rows, each row sw tiles narrower per side than the one below
    pyramid(cx, y0, h, sw = 1, c = '#') { for (let r = 0; r < h; r++) { const e = (h - 1 - r) * sw; api.rect(cx - e, y0 + r, cx + e, y0 + r, c); } },
    // upside-down pyramid hanging down from yTop
    ipyramid(cx, yTop, h, sw = 1, c = '#') { for (let r = 0; r < h; r++) { const e = (h - 1 - r) * sw; api.rect(cx - e, yTop - r, cx + e, yTop - r, c); } },
    // carve a pool: clear the tiles and fill them with water
    pool(x1, y1, x2, y2) { api.rect(x1, y1, x2, y2, ' '); api.water(x1, y1, x2, y2); },
    blower(x, y, h = 7) { api.set(x, y, 'F'); blowers.push({ x, y, h }); },
  };
  build(api);
  return { ...meta, grid, water, magnets, movers, blowers };
}

export const LEVELS = [
  // 1 ------------------------------------------------------------------------
  make({ name: 'First Bounce', W: 98, H: 12, hue: 215,
    hint: 'Roll with ← → and jump with ↑ or Space. Collect every ring. A green pump blows you up to float on water!',
    touchHint: 'Use ◀ ▶ to roll and JUMP to jump. Collect every ring. A green pump blows you up to float on water!' }, (l) => {
    l.set(3, 2, 'S');
    l.rings([8, 3]);
    l.rect(12, 2, 13, 2);
    l.rings([16, 4]);
    l.pit(20, 22);
    l.rect(26, 3, 30, 3);
    l.rings([28, 4]);
    l.spikes(35, 36);
    // a plain-looking block... with a secret inside
    l.rect(40, 2, 43, 3);
    l.set(40, 2, 'H'); l.set(41, 2, 'H'); l.set(42, 2, 'L');
    l.rings([45, 4]);
    l.set(47, 2, 'C');
    l.pit(50, 52);
    l.set(57, 2, 'b');
    l.rings([57, 6]);
    l.spikes(60, 62);
    l.rect(66, 2, 67, 2);
    l.rect(68, 2, 69, 3);
    l.rings([72, 4]);
    // water: the pump inflates you so you float over the spiky pool
    l.set(74, 2, 'P');
    l.rect(78, 2, 78, 3);
    l.pool(79, 2, 86, 3);
    l.spikes(79, 86);
    l.rect(87, 2, 87, 3);
    l.rings([82, 5]);
    l.rings([92, 3]);
    l.set(95, 2, 'E');
  }),

  // 2 ------------------------------------------------------------------------
  make({ name: 'Spring Valley', W: 100, H: 12, hue: 165,
    hint: 'Springs launch you high. Only a big (pumped) ball floats on water. Spiders bite!' }, (l) => {
    l.set(3, 2, 'S');
    l.rings([7, 4]);
    l.set(11, 2, '*');
    l.rect(13, 2, 14, 5);
    l.rings([12, 7], [17, 3]);
    l.spikes(19, 20);
    // low tunnel (the ceiling hides a secret)
    l.rect(24, 5, 34, 10);
    l.ceilSpikes(28, 29, 4);
    l.spikes(31, 31);
    l.set(33, 5, 'L');
    l.rings([26, 3]);
    l.set(37, 2, 'C');
    l.mover(42, 2, 'x', 2, 2);
    l.rings([46, 4]);
    l.pit(49, 51);
    l.pit(54, 56);
    l.rings([53, 4]);
    // spring over the spike field
    l.set(58, 2, '*');
    l.rect(62, 6, 68, 6);
    l.spikes(61, 68);
    l.rings([65, 7]);
    l.set(71, 2, 'C');
    l.set(72, 2, 'P');                 // pump: only a big ball floats over the spikes
    // first pool: float across
    l.rect(74, 2, 74, 3);
    l.pool(75, 2, 82, 3);
    l.spikes(75, 82);
    l.rect(83, 2, 83, 3);
    l.rings([78, 5]);
    l.ceilSpikes(80, 81, 6);
    l.set(88, 2, 'b');
    l.rect(89, 2, 90, 5);
    l.rings([88, 7]);
    l.set(96, 2, 'E');
  }),

  // 3 ------------------------------------------------------------------------
  make({ name: 'Pump Works', W: 104, H: 12, hue: 120,
    hint: 'A normal ball fits the 1-tile tunnel. Pumps blow you up BIG: big balls jump higher and float over spiky water.' }, (l) => {
    l.set(3, 2, 'S');
    l.rings([6, 3]);
    // 1-tile tunnel: a normal ball fits, a big one would not
    l.rect(14, 3, 22, 10);
    l.rings([18, 2]);
    l.rings([24, 3]);
    l.set(26, 2, 'P');
    // tall wall: big ball only
    l.rect(30, 2, 31, 4);
    l.rings([31, 7]);
    l.set(34, 2, 'C');
    // spiky pool: big floats over the spikes
    l.rect(36, 2, 36, 3);
    l.pool(37, 2, 44, 3);
    l.spikes(37, 43);
    l.rings([40, 5]);
    // the block after the pool hides a pocket
    l.rect(45, 2, 48, 5);
    l.rect(45, 3, 46, 4, 'H');
    l.set(47, 3, 'L');
    l.rings([58, 4]);
    l.set(69, 2, 'C');
    l.mover(73, 2, 'x', 1.5, 2.2);
    l.rings([73, 5]);
    // second pool with ceiling spikes
    l.rect(77, 2, 77, 3);
    l.pool(78, 2, 86, 3);
    l.spikes(78, 86);
    l.ceilSpikes(80, 84, 6);
    l.rect(87, 2, 87, 3);
    l.rings([82, 4]);
    l.spikes(91, 92);
    l.rings([92, 5]);
    l.set(98, 2, 'E');
  }),

  // 4 ------------------------------------------------------------------------
  make({ name: 'Spike Caverns', W: 110, H: 14, hue: 275,
    hint: 'Timing is everything. Blowers carry you up. Checkpoints keep your progress.' }, (l) => {
    l.set(3, 2, 'S');
    l.rect(8, 5, 20, 12);
    l.ceilSpikes(11, 12, 4);
    l.ceilSpikes(17, 18, 4);
    l.spikes(14, 14);
    l.rings([10, 2], [19, 2]);
    l.mover(24, 4, 'y', 2, 2);
    l.rings([27, 3]);
    l.pit(30, 32);
    l.pit(36, 38);
    l.rings([34, 4]);
    l.set(42, 2, 'C');
    // staircase above a spike pit
    l.rect(46, 3, 48, 3);
    l.rect(51, 5, 53, 5);
    l.rect(56, 7, 58, 7);
    l.rect(61, 9, 63, 9);
    l.spikes(49, 65);
    l.rings([57, 8], [62, 10]);
    l.set(62, 12, '+');
    // a blower that leads... somewhere
    l.blower(67, 2, 10);
    l.rect(65, 11, 69, 12);
    l.set(67, 11, 'L');
    l.set(71, 2, 'C');
    l.mover(75, 2, 'x', 1.8, 2);
    l.mover(82, 2, 'x', 2, 2.5, 1);
    l.rings([79, 4]);
    l.set(88, 2, '*');
    l.rect(91, 6, 96, 6);
    l.rings([93, 7]);
    l.rect(97, 2, 98, 7);
    l.rings([98, 9]);
    l.set(106, 2, 'E');
  }),

  // 5 ------------------------------------------------------------------------
  make({ name: 'Bouncy Castle', W: 104, H: 16, hue: 320,
    hint: 'Hold JUMP while landing on pink blocks for a super bounce. Ride the blowers!' }, (l) => {
    l.set(3, 2, 'S');
    l.rect(8, 1, 20, 1, 'b');
    l.rings([11, 6], [15, 7], [19, 6]);
    l.set(21, 2, 'b');
    l.rect(22, 2, 23, 6);
    // look behind you after the castle wall
    l.set(23, 2, 'H'); l.set(22, 2, 'L');
    l.pit(26, 34);
    l.set(28, 3, 'b');
    l.set(32, 3, 'b');
    l.rings([30, 6]);
    l.set(29, 9, '+');
    l.set(37, 2, 'C');
    l.spikes(40, 52);
    l.set(42, 3, 'b');
    l.set(45, 3, 'b');
    l.set(48, 3, 'b');
    l.set(51, 3, 'b');
    l.rings([43, 7], [47, 7]);
    l.mover(46.5, 10, 'x', 3, 1.6);
    l.set(56, 2, 'C');
    l.mover(64, 4, 'y', 2, 2.2, 0);
    l.mover(68, 4, 'y', 2, 2.2, 1.5);
    l.mover(72, 4, 'y', 2, 2.2, 3);
    l.rings([66, 3], [70, 3]);
    // blower over a spike pit up to a high ledge
    l.spikes(75, 79);
    l.blower(77, 2, 10);
    l.rect(80, 9, 86, 9);
    l.rings([83, 10]);
    l.spikes(80, 90);
    l.mover(89, 8, 'y', 2, 2.4);
    l.rings([88, 12]);
    l.set(98, 2, 'E');
  }),

  // 6 ------------------------------------------------------------------------
  make({ name: 'Windy Heights', W: 122, H: 18, hue: 190,
    hint: 'Blowers lift you over the spikes. Don\'t look down!' }, (l) => {
    l.set(3, 2, 'S');
    l.rings([6, 3]);
    l.spikes(11, 23);
    l.blower(9, 2, 8);
    l.rect(11, 7, 14, 7);
    l.rings([13, 8]);
    l.mover(16.5, 9, 'y', 1.5, 2);
    l.rect(19, 7, 21, 7);
    l.rings([20, 8]);
    l.blower(24, 2, 13);
    l.spikes(25, 37);
    l.rect(26, 12, 30, 12);
    l.ceilSpikes(26, 30, 16);
    l.rings([28, 13]);
    l.set(29, 13, 'C');
    l.mover(33, 13.5, 'y', 1.5, 2.2);
    l.rect(35, 12, 39, 12);
    l.rings([37, 14]);
    // secret in the ceiling chunk above
    l.rect(37, 15, 39, 16);
    l.set(38, 15, 'L');
    l.set(43, 2, 'C');
    l.rect(49, 3, 56, 6);
    l.rings([52, 2]);
    l.set(59, 2, 'P');
    l.mover(64, 2, 'x', 2, 2.4);
    // spiky pool, spider overhead
    l.rect(68, 2, 68, 3);
    l.pool(69, 2, 78, 3);
    l.spikes(69, 78);
    l.ceilSpikes(70, 77, 7);
    l.mover(73.5, 5.2, 'x', 3, 1.5);
    l.rect(79, 2, 79, 3);
    l.rings([74, 4]);
    // big ride up
    l.spikes(81, 82);
    l.spikes(84, 108);
    l.blower(83, 2, 12);
    l.rect(85, 11, 90, 11);
    l.rings([88, 12]);
    l.set(89, 12, 'C');
    l.rect(94, 9, 95, 9);
    l.mover(97, 11, 'y', 1.5, 2);
    l.rect(99, 7, 100, 7);
    l.mover(102, 9, 'y', 1.5, 2.3, 1);
    l.rect(104, 5, 105, 5);
    l.rings([99, 8], [104, 6]);
    l.set(112, 2, '+');
    l.rings([110, 3]);
    l.set(117, 2, 'E');
  }),

  // 7 ------------------------------------------------------------------------
  make({ name: 'Deep Waters', W: 122, H: 16, hue: 200,
    hint: 'A normal ball sinks, only a big (pumped) ball floats. Dive under the wall first, then pump up to float out.' }, (l) => {
    l.rect(1, 2, 120, 5); // raised ground, pools are dug into it
    l.set(3, 6, 'S');
    l.rings([7, 7]);
    // pool 1: dive under the wall (a normal ball sinks), the pump at the far end floats you out
    l.pool(10, 2, 25, 5);
    l.rect(14, 4, 22, 10);
    l.set(18, 4, 'L');
    l.spikes(16, 16);
    l.rings([18, 2]);
    l.set(25, 2, 'P');
    l.set(28, 6, 'C');
    // pool 2: big ball floats over the spikes, a spider skims the surface
    l.pool(32, 2, 45, 5); l.spikes(32, 45, 2);
    l.mover(38, 7.6, 'x', 3, 1.6);
    l.rings([38, 6]);
    l.set(47, 6, 'C');
    // pool 3: ride the blower up to the high platforms
    l.pool(49, 2, 58, 5); l.spikes(49, 58, 2);
    l.blower(56, 2, 11);
    l.rect(58, 10, 62, 10);
    l.rings([60, 11]);
    l.spikes(59, 77, 6);
    l.rect(66, 10, 68, 10);
    l.mover(70.5, 11.5, 'y', 1.5, 2);
    l.rect(73, 10, 75, 10);
    l.rings([67, 11], [74, 12]);
    l.set(83, 6, 'C');
    // pool 4: long spiky crossing
    l.pool(86, 2, 106, 5);
    l.spikes(86, 106);
    l.ceilSpikes(89, 103, 9);
    l.mover(92, 7.6, 'y', 1.3, 1.7);
    l.mover(100, 7.6, 'y', 1.3, 1.9, 2);
    l.rings([96, 7]);
    l.set(108, 6, '+');
    l.rings([111, 7]);
    l.set(116, 6, 'E');
  }),

  // 8 ------------------------------------------------------------------------
  make({ name: 'The Abyss', W: 100, H: 16, hue: 205,
    hint: 'A normal ball sinks to the seabed. Collect the rings down there, then pop the green pump to float back up!' }, (l) => {
    l.rect(1, 2, 98, 8);                  // raised ground; the abyss is dug into it
    l.set(3, 9, 'S');
    l.set(10, 9, 'C');
    l.rings([7, 10]);
    l.pool(20, 2, 70, 9);                 // 8 tiles deep
    l.rect(19, 9, 19, 9);                 // brim
    l.rect(71, 9, 71, 9);
    // seabed: rings = points, with a few blocks, spikes and spiders to dodge
    l.rings([23, 2], [26, 2], [29, 2]);
    l.rect(32, 2, 33, 3);
    l.rings([32, 5]);
    l.spikes(35, 36);
    l.rings([37, 4], [39, 2], [42, 2]);
    l.rect(45, 2, 47, 4);
    l.rings([46, 6]);
    l.mover(52, 5.5, 'y', 1.5, 1.4);
    l.rings([50, 2], [54, 2]);
    l.spikes(56, 57);
    l.mover(61, 3.9, 'x', 2.2, 1.3, 1);
    l.rings([59, 2], [63, 2], [65, 3]);
    l.rect(67, 2, 67, 3);
    l.set(70, 2, 'P');                    // pump: big balls float back to the surface
    l.set(73, 9, 'C');
    l.rings([76, 10]);
    // secret behind fake bricks
    l.rect(82, 9, 85, 10);
    l.set(82, 9, 'H'); l.set(83, 9, 'H'); l.set(84, 9, 'L');
    l.rings([88, 10]);
    l.set(94, 9, 'E');
  }),

  // 9 ------------------------------------------------------------------------
  make({ name: 'Neon Gauntlet', W: 134, H: 14, hue: 25,
    hint: 'The final gauntlet. Everything you have learned. Good luck!' }, (l) => {
    l.set(3, 2, 'S');
    l.spikes(8, 9);
    l.rings([8, 4]);
    l.rect(13, 5, 25, 12);
    l.ceilSpikes(15, 16, 4);
    l.spikes(19, 19);
    l.spikes(23, 23);
    l.rings([21, 3]);
    l.set(29, 2, 'C');
    l.pit(32, 34);
    l.pit(39, 41);
    l.mover(36.5, 4.2, 'y', 2, 2);
    l.rings([36, 4]);
    l.set(46, 2, 'b');
    l.rect(47, 2, 48, 6);
    l.rings([46, 8]);
    l.set(52, 2, 'C');
    l.rect(55, 3, 57, 3);
    l.rect(60, 5, 62, 5);
    l.rect(65, 7, 67, 7);
    l.rect(70, 7, 73, 7);
    l.spikes(58, 74);
    l.mover(63.5, 9, 'y', 1.5, 2.2);
    l.rings([61, 6], [72, 8]);
    l.set(78, 2, 'C');
    l.set(81, 2, '*');
    l.rect(85, 6, 91, 6);
    l.spikes(85, 92);
    l.mover(88, 7, 'x', 2, 1.8);
    l.rings([89, 9]);
    l.rect(87, 10, 89, 12);
    l.set(88, 10, 'L');
    l.mover(97, 4, 'y', 2, 2.4, 0);
    l.mover(101, 4, 'y', 2, 2.4, 2);
    l.mover(105, 4, 'y', 2, 2.4, 4);
    l.rings([99, 3], [103, 3]);
    l.rect(109, 2, 110, 3);
    l.rings([111, 5]);
    l.rect(116, 3, 122, 12);
    l.rings([119, 2]);
    l.set(124, 2, 'P');
    l.spikes(126, 127);
    l.set(125, 5, '+');
    l.set(130, 2, 'E');
  }),

  // 10 -----------------------------------------------------------------------
  make({ name: 'Twin Pools', W: 100, H: 12, hue: 190,
    hint: 'Grab the pump first: only a big ball floats over the spiky pools, and it can jump from the water surface.' }, (l) => {
    l.set(3, 2, 'S');
    l.rings([7, 3]);
    l.set(8, 2, 'P');
    l.rect(11, 2, 11, 3);
    l.pool(12, 2, 22, 3); l.spikes(12, 22); l.rect(23, 2, 23, 3);
    l.rings([17, 5]);
    l.mover(17, 7, 'x', 3, 1.5);
    l.set(27, 2, 'C');
    l.rect(31, 2, 32, 3);
    l.rings([36, 4]);
    l.pit(39, 41);
    l.rect(48, 2, 48, 3);
    l.pool(49, 2, 60, 3); l.spikes(49, 60); l.ceilSpikes(53, 57, 6); l.rect(61, 2, 61, 3);
    l.rings([55, 4]);
    l.set(65, 2, 'C');
    l.rect(71, 2, 72, 4);
    l.rings([72, 7], [78, 4]);
    l.rect(85, 2, 86, 4);
    l.rings([86, 7]);
    l.mover(91, 2, 'x', 1.5, 2.2);
    l.set(96, 2, 'E');
  }),

  // 11 -----------------------------------------------------------------------
  make({ name: 'Triangle Trail', W: 110, H: 14, hue: 40,
    hint: 'Climb the stone pyramids and hop the spiky valleys. The exit sits on the last pyramid.' }, (l) => {
    l.set(3, 2, 'S');
    l.rings([8, 3]);
    l.pyramid(14, 2, 4, 2); l.rings([14, 7]);
    l.spikes(21, 23);
    l.pyramid(32, 2, 5, 2); l.rings([32, 8]);
    l.set(42, 2, 'C');
    l.spikes(44, 46); l.spikes(49, 51); l.rings([47, 4]);
    l.pyramid(58, 2, 6, 1); l.rings([58, 9]);
    l.spikes(64, 66);
    l.set(68, 2, 'C');
    l.ipyramid(80, 12, 4, 2); l.ceilSpikes(80, 80, 8); l.rings([80, 4]);
    l.mover(77, 2, 'x', 2, 2);
    l.spikes(84, 86);
    l.pyramid(95, 2, 3, 2); l.set(95, 5, 'E');
  }),

  // 12 -----------------------------------------------------------------------
  make({ name: 'Three Lanes', W: 100, H: 22, hue: 330,
    hint: 'Three lanes, only ONE reaches the exit. Dead ends mean turning back. Springs and holes in the hall lead to the other lanes.' }, (l) => {
    l.rect(1, 5, 99, 6);               // floor of lane B / ceiling of lane A
    l.rect(4, 5, 6, 6, ' ');           // hole down to lane A
    l.rect(12, 10, 99, 11);            // floor of lane C / ceiling of lane B
    l.rect(1, 18, 99, 21);             // ceiling of lane C
    l.set(2, 7, 'S');
    l.set(9, 7, '*');                  // spring up to lane C
    l.set(5, 2, '*');                  // spring from lane A's hall back up to the hall
    // lane A (ground): dead end
    l.spikes(20, 21, 2); l.mover(30, 2, 'x', 2, 2); l.set(47, 2, '+'); l.rect(50, 2, 98, 4);
    // lane B (middle): dead end
    l.spikes(25, 27, 7); l.rect(35, 7, 35, 8); l.spikes(45, 47, 7); l.set(58, 7, '+'); l.rect(62, 7, 98, 9);
    // lane C (top): the real way
    l.set(14, 12, 'C');
    l.spikes(20, 22, 12); l.rings([26, 14]);
    l.mover(34, 13.5, 'x', 2.5, 2);
    l.set(37, 12, 'C');
    l.rect(40, 10, 42, 11, ' ');       // trap: falling here drops you into lane B
    l.pyramid(55, 12, 4, 1); l.rings([55, 17]);
    l.spikes(61, 63, 12); l.rings([66, 14]);
    l.set(69, 12, 'C');
    l.rect(70, 12, 70, 13);
    l.spikes(71, 89, 12);
    l.rect(72, 14, 74, 14); l.rect(77, 14, 79, 14); l.rect(82, 14, 84, 14); l.rect(87, 14, 89, 14);
    l.rings([78, 16], [88, 16]);
    l.set(95, 12, 'E');
  }),

  // 13 -----------------------------------------------------------------------
  make({ name: 'Sky Plunge', W: 30, H: 72, hue: 250,
    hint: 'Mission: top to bottom! Drop through the holes, land on ledges for rings, and dodge spikes and spiders.' }, (l) => {
    const plat = (y, a, b) => { l.rect(1, y, 28, y); l.rect(a, y, b, y, ' '); };
    l.set(4, 67, 'S');
    plat(66, 21, 25); l.spikes(13, 13, 67); l.rings([9, 68]);
    plat(57, 4, 8); l.rings([23, 58]); l.set(12, 58, 'C'); l.spikes(15, 16, 58); l.mover(19, 62, 'x', 4, 2);
    plat(48, 19, 23); l.rings([6, 49]); l.spikes(12, 13, 49); l.set(26, 49, 'C'); l.mover(10, 53, 'x', 4, 2.2, 1);
    plat(39, 5, 9); l.rings([21, 40]); l.spikes(14, 16, 40); l.set(25, 40, 'C');
    // zig-zag of ledges: each one has spikes on part of its top
    l.rect(1, 33, 14, 33); l.spikes(1, 3, 34); l.rings([10, 34]);
    l.rect(15, 27, 28, 27); l.spikes(26, 28, 28); l.rings([20, 28]);
    l.rect(1, 21, 14, 21); l.spikes(1, 3, 22); l.rings([10, 22]);
    l.rect(15, 15, 28, 15); l.spikes(26, 28, 16); l.rings([20, 16]);
    l.mover(14, 30, 'x', 5, 2); l.mover(14, 24, 'x', 6, 2.2); l.mover(14, 18, 'x', 6, 1.9, 1);
    l.set(3, 34, 'C'); l.set(14, 22, 'C');
    l.pool(1, 2, 14, 3); l.rings([8, 3]);
    l.set(10, 2, 'E');
  }),

  // 14 -----------------------------------------------------------------------
  make({ name: 'Magnet Mines', W: 110, H: 14, hue: 280,
    hint: 'Purple fields are magnetic: you can only make tiny hops. Jump BEFORE the field, or use springs and pink bouncers (hold jump).' }, (l) => {
    l.set(3, 2, 'S');
    l.rings([7, 3]);
    l.magnet(12, 2, 26, 9);
    l.mover(16, 5, 'y', 2.2, 2.2, 0); l.mover(21, 5, 'y', 2.2, 2.2, 2);
    l.rings([24, 3]);
    l.set(29, 2, 'C');
    l.pit(33, 34); l.magnet(31, 2, 38, 8);
    l.rings([36, 3]);
    l.magnet(40, 2, 47, 8);
    l.set(46, 2, '*');
    l.rect(48, 2, 49, 5);
    l.rings([49, 7]);
    l.set(53, 2, 'C');
    l.mover(58, 2, 'x', 2, 2);
    l.spikes(62, 63);
    l.set(66, 1, 'b'); l.rect(70, 2, 70, 4); l.magnet(63, 2, 69, 9);
    l.rings([70, 6]);
    l.set(76, 2, 'C');
    l.magnet(80, 2, 90, 9);
    l.mover(83, 5, 'y', 2.2, 2, 1); l.mover(87, 5, 'y', 2.2, 2, 3);
    l.rings([85, 3]);
    l.spikes(95, 97);
    l.set(104, 2, 'E');
  }),

  // 15 -----------------------------------------------------------------------
  make({ name: 'Coral Reef', W: 110, H: 14, hue: 175,
    hint: 'Your ball sinks: collect the rings on the seabed and ride a blower out. The green pump (underwater) blows you up so you float to the surface.' }, (l) => {
    l.rect(1, 2, 108, 5);
    l.set(3, 6, 'S'); l.rings([7, 7]);
    l.pool(14, 2, 29, 5);
    l.rings([17, 2], [21, 3], [25, 2]);
    l.spikes(22, 23, 2); l.mover(20, 4, 'y', 0.8, 1.6);
    l.blower(29, 2, 5);
    l.set(36, 6, 'C');
    l.pool(44, 2, 60, 5);
    l.rings([47, 2], [51, 2], [55, 2]);
    l.mover(50, 4, 'x', 3, 1.5);
    l.blower(60, 2, 5);
    l.set(63, 6, 'C');
    l.pool(66, 2, 77, 5);
    l.rings([69, 2], [70, 3]);
    l.set(77, 2, 'P');                 // underwater pump: you balloon up and shoot to the surface
    l.pool(82, 2, 96, 5); l.spikes(82, 96, 2);
    l.rings([89, 6]);
    l.mover(89, 8, 'x', 3, 1.4);
    l.pyramid(103, 6, 3, 2); l.set(103, 9, 'E');
  }),

  // 16 -----------------------------------------------------------------------
  make({ name: 'Deep Sea', W: 120, H: 18, hue: 205, underwater: true,
    hint: 'A fully underwater level! You sink along the seabed. Find the green pump, balloon up the shaft, and float along the roof to the exit.' }, (l) => {
    l.flood();
    l.rect(1, 6, 118, 11);
    l.rect(64, 6, 66, 11, ' ');         // the shaft up
    l.set(3, 2, 'S');
    // seabed (a normal ball sinks and walks)
    l.rings([8, 2], [20, 3], [34, 2], [44, 3], [52, 2], [58, 3]);
    l.spikes(16, 17, 2);
    l.rect(30, 2, 30, 2);
    l.mover(40, 4, 'y', 1, 1.8);
    l.spikes(48, 49, 2);
    l.mover(55, 4, 'y', 1, 2.1, 1.5);
    l.set(62, 2, 'P');                  // the pump: you balloon up and float
    l.rings([65, 9]);
    // upper deck: a big ball floats along the ceiling
    l.rings([72, 16], [80, 16], [90, 16], [100, 16], [108, 16]);
    l.mover(78, 13.5, 'y', 1.5, 1.6); l.mover(94, 13.5, 'y', 1.5, 1.6, 2); l.mover(104, 13.5, 'y', 1.5, 1.6, 4);
    l.rect(116, 14, 116, 14);
    l.set(116, 15, 'E');
  }),

  // 17 -----------------------------------------------------------------------
  make({ name: "Pharaoh's Pyramid", W: 70, H: 16, hue: 45,
    hint: "The pyramid's slope is lined with spikes. Find the hidden tunnel, take the spring up and come out on the other side." }, (l) => {
    l.set(3, 2, 'S'); l.rings([7, 3]);
    l.spikes(12, 13); l.pit(18, 20); l.set(23, 2, 'C');
    l.mover(28, 2, 'x', 2, 2);
    l.pyramid(50, 2, 9, 2);
    for (let r = 3; r <= 7; r++) { const e = (8 - r) * 2; l.spikes(50 - e, 50 - e + 1, 3 + r); }
    l.rect(36, 3, 56, 4, ' ');              // tunnel into the pyramid
    l.rings([42, 3], [53, 3]);
    l.spikes(46, 47, 3);
    l.rect(49, 5, 51, 5, ' ');              // shaft up
    l.rect(47, 6, 53, 7, ' ');              // upper chamber
    l.set(50, 3, '*'); l.rings([50, 7]);
    l.rect(54, 6, 57, 7, ' ');              // way out onto the east slope
    l.set(50, 11, 'E');
  }),

  // 18 -----------------------------------------------------------------------
  make({ name: 'Magnetic Plunge', W: 28, H: 64, hue: 300,
    hint: 'Free fall again, but the ledges are magnetic: no jumping! Wait for the spiders to move and walk to the next hole.' }, (l) => {
    l.set(4, 57, 'S');
    const rows = [[56, 20, 24], [47, 4, 8], [38, 19, 23], [29, 5, 9], [20, 18, 22], [11, 6, 10]];
    rows.forEach(([y, a, b], k) => {
      l.rect(1, y, 26, y); l.rect(a, y, b, y, ' ');
      l.magnet(1, y + 1, 26, y + 3);
      if (k > 0) {
        const pc = Math.round((rows[k - 1][1] + rows[k - 1][2]) / 2);
        l.rings([pc, y + 1]);
        l.mover(13, y + 2.2, 'y', 1.2, 1.8, k);
        l.mover(13, y + 5.5, 'x', 6, 1.8 + k * 0.2, k);
        if (k % 2) l.set(3, y + 1, 'C');
      }
    });
    l.rings([9, 57]);
    l.set(24, 2, 'E'); l.rings([8, 3]);
  }),

  // 19 -----------------------------------------------------------------------
  make({ name: 'Sunken Temple', W: 120, H: 16, hue: 190,
    hint: 'Magnetic pools! Dive for the rings and ride the blowers out. The pump near the end lets you float over the last spiky pool.' }, (l) => {
    l.rect(1, 2, 118, 5);
    l.set(3, 6, 'S'); l.rings([7, 7]);
    l.pool(14, 2, 30, 5); l.magnet(14, 2, 30, 5);
    l.rings([17, 2], [22, 3], [27, 2]);
    l.mover(20, 4.2, 'y', 0.9, 1.5);
    l.blower(30, 2, 5);
    l.set(36, 6, 'C');
    l.pyramid(46, 6, 4, 2); l.rings([46, 11]);
    l.mover(57, 6, 'x', 2, 2);
    l.pool(64, 2, 82, 5); l.magnet(64, 2, 82, 5);
    l.rings([67, 2], [72, 2], [77, 3]);
    l.mover(74, 4, 'x', 3, 1.5);
    l.blower(82, 2, 5);
    l.set(86, 6, 'C');
    l.set(88, 6, 'P');
    l.pool(92, 2, 108, 5); l.spikes(92, 108, 2); l.magnet(92, 6, 108, 9);
    l.rect(109, 5, 109, 5, ' ');
    l.rings([100, 6]);
    l.set(114, 6, 'E');
  }),

  // 20 -----------------------------------------------------------------------
  make({ name: 'Grand Finale', W: 150, H: 18, hue: 20,
    hint: 'Everything at once: pyramids, magnets, spiky water and a three-lane fork. Only the TOP lane reaches the exit!' }, (l) => {
    l.set(3, 2, 'S');
    l.pyramid(14, 2, 4, 2); l.rings([14, 7]);
    l.spikes(21, 23);
    l.pyramid(31, 2, 4, 2); l.rings([31, 7]);
    l.set(40, 2, 'C');
    l.magnet(44, 2, 67, 9);
    l.mover(48, 5.5, 'y', 2.2, 2.2); l.mover(54, 5.5, 'y', 2.2, 2.2, 2);
    l.rings([58, 3]);
    l.set(64, 1, 'b'); l.rect(68, 2, 68, 4); l.rings([68, 6]);
    l.set(72, 2, 'C');
    l.set(73, 2, 'P');
    l.rect(75, 2, 75, 3); l.pool(76, 2, 90, 3); l.spikes(76, 90); l.rect(91, 2, 91, 3);
    l.rings([83, 5]); l.mover(83, 7, 'x', 3, 1.6);
    l.set(96, 2, 'C');
    l.rings([108, 4]);
    // the fork
    l.set(120, 2, '*'); l.set(126, 7, '*');
    l.rect(124, 5, 148, 6);
    l.rect(128, 10, 148, 11);
    l.rect(124, 17, 148, 17);
    l.spikes(130, 131, 2); l.rect(140, 2, 148, 4);
    l.spikes(132, 134, 7); l.rect(140, 7, 148, 9);
    l.set(130, 12, 'C');
    l.spikes(133, 135, 12); l.rings([138, 14]);
    l.mover(141, 13.5, 'x', 2, 2);
    l.spikes(144, 145, 12); l.rings([144, 14]);
    l.set(147, 12, 'E');
  }),
];
