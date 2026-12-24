/* Random mascot maker for The Egg Store.
   Every hatch draws a new one-of-a-kind character as SVG, shaped by the quiz:
   type -> animal / robot / object, personality -> face + accessory, voice -> small detail,
   style -> Flat 2D / Soft 3D / Pixel Art / Hand-drawn rendering. */

const INK = '#2b1d16';
const PALETTES = [
  {main:'#f08a3c', dark:'#c2601f', belly:'#fff3e0', accent:'#2f6fd6'},
  {main:'#4f8ff0', dark:'#2c5fbe', belly:'#eef5ff', accent:'#ffc93c'},
  {main:'#5cc6a0', dark:'#2f9472', belly:'#effbf4', accent:'#f2683c'},
  {main:'#f48fb1', dark:'#cf5f86', belly:'#fff0f5', accent:'#6c5ce7'},
  {main:'#ffc93c', dark:'#d8981a', belly:'#fff8e1', accent:'#e5483b'},
  {main:'#9a7bf0', dark:'#6a4fc4', belly:'#f3efff', accent:'#ffb433'},
  {main:'#e5483b', dark:'#a92a20', belly:'#fff1ea', accent:'#ffd34d'},
  {main:'#2bb3c0', dark:'#1a7f89', belly:'#e9fbfd', accent:'#ff8a5b'},
  {main:'#8bc34a', dark:'#5a8f2a', belly:'#f6fbe9', accent:'#ff7aa2'},
  {main:'#c98a56', dark:'#8f5a2e', belly:'#fbefd9', accent:'#3fa7d6'}
];
const ROBOT_SHELL = ['#f4f1ea', '#eef3fb', '#fff7e8', '#f1eefb'];
export const NAMES = ['Bolt', 'Pip', 'Mochi', 'Nova', 'Biscuit', 'Ziggy', 'Momo', 'Sprout', 'Dot', 'Taro', 'Juno', 'Echo', 'Nimbus', 'Pebble', 'Kiko', 'Lumi', 'Tofu', 'Fizz', 'Bean', 'Pico', 'Waffles', 'Sunny', 'Boba', 'Comet', 'Noodle', 'Peanut', 'Zuzu', 'Miso', 'Gizmo', 'Tiko', 'Clover', 'Pudding'];

const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * k)); };
const lighten = (c, k) => mix(c, '#ffffff', k), darken = (c, k) => mix(c, '#000000', k);

export function seeded(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* shape helpers (all return path data) */
const E = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`;
const R = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const star4 = (x, y, r) => `M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}z`;
const bolt = (x, y, s) => `M${x + 2 * s} ${y - 12 * s}l${-9 * s} ${13 * s}h${7 * s}l${-3 * s} ${11 * s}l${10 * s} ${-14 * s}h${-7 * s}z`;

export const TYPE_KEYS = ['animal', 'robot', 'object'];
export const STYLE_KEYS = ['flat', 'soft3d', 'pixel', 'hand'];
const SPECIES = ['cat', 'bear', 'bunny', 'fox', 'chick', 'dino', 'mouse'];
const OBJECTS = ['mug', 'box', 'bulb', 'pot', 'cloud', 'star'];

/* brand colors -> a mascot palette: the most colorful brand color becomes the body, another one the accent */
const sat = c => { const [r, g, b] = hex(c).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx === 0 ? 0 : (mx - mn) / mx; };
const lum = c => { const [r, g, b] = hex(c); return (r*299 + g*587 + b*114) / 255000; };
function brandPalette(colors, r){
  const ok = (colors || []).filter(c => /^#[0-9a-f]{6}$/i.test(c));
  if (!ok.length) return null;
  const usable = ok.filter(c => lum(c) > .12 && lum(c) < .93);
  const ranked = (usable.length ? usable : ok).slice();     // already in order of how much of the brand they cover
  if (sat(ranked[0]) < .15 && ranked.some(c => sat(c) >= .15)) ranked.sort((a, b) => sat(b) - sat(a));   // skip a grey/black lead colour
  let main = ranked[0];
  if (lum(main) < .12) main = mix(main, '#ffffff', .35);   // near-black brands get a soft charcoal body
  if (lum(main) > .93) main = mix(main, '#000000', .12);
  const rest = ok.filter(c => c !== ranked[0]);
  const accent = rest.length ? rest.slice().sort((a, b) => sat(b) - sat(a))[0] : PALETTES[Math.floor(r() * PALETTES.length)].accent;
  return {main, dark:darken(main, .28), belly:mix(main, '#ffffff', .86), accent:Math.abs(lum(accent) - lum(main)) < .06 ? mix(accent, '#ffffff', .45) : accent, brand:true};
}
// words in the brand text nudge what the mascot is
const OBJECT_HINTS = [[/\b(coffee|cafe|caf\u00e9|teas?|drinks?|bakery|food|restaurants?|kitchen|cook\w*|recipes?|mugs?|cups?)\b/, 'mug'], [/\b(ship\w*|deliver\w*|logistics?|parcels?|packages?|boxe?s?|e-?commerce|shops?|stores?|retail|warehouses?)\b/, 'box'], [/\b(ideas?|ai|learn\w*|educat\w*|courses?|schools?|insights?|innovat\w*|research|bulbs?|lamps?|light)\b/, 'bulb'], [/\b(plants?|gardens?|flowers?|eco|green|organic|farms?|grow\w*|sustain\w*|pots?)\b/, 'pot'], [/\b(cloud|clouds|saas|software|apps?|platform|data|hosting|servers?|api|devs?|workflows?|automation)\b/, 'cloud'], [/\b(stars?|reviews?|ratings?|awards?|events?|creators?|music|games?|fans?|rockets?|space|sparkles?)\b/, 'star']];
const ANIMAL_HINTS = [[/\b(cats?|kittens?|meow|lions?|tigers?|leopards?|cheetahs?|lynx)\b/, 'cat'], [/\b(bears?|honey|outdoors?|camping|pandas?|koalas?|sloths?|dogs?|pupp(y|ies)|otters?|raccoons?|monkeys?)\b/, 'bear'], [/\b(owls?|penguins?|ducks?|ducklings?|parrots?|geese|goose)\b/, 'chick'], [/\b(frogs?|lizards?|dragons?|turtles?|crocodiles?|sharks?|whales?)\b/, 'dino'], [/\b(hamsters?|squirrels?|hedgehogs?)\b/, 'mouse'], [/\b(deer|lambs?|sheep|alpacas?|llamas?)\b/, 'bunny'], [/\b(bunny|bunnies|rabbits?|carrots?)\b/, 'bunny'], [/\b(fox|foxes|foxy)\b/, 'fox'], [/\b(chicks?|birds?|chickens?|poultry)\b/, 'chick'], [/\b(dinos?|dinosaurs?|jurassic|rawr)\b/, 'dino'], [/\b(mouse|mice|cheese)\b/, 'mouse']];
const hinted = (txt, table) => { for (const [re, v] of table) if (re.test(txt)) return v; return null; };

/** answers: {personality:0..3, type:0..3, voice:0..2, style:0..3, colors:[hex], hint:'brand words'}
 *  an index of -1 (or a custom text answer) falls back to the brand words and a random pick */
export function randomSpec(answers = {}, seed = (Math.random() * 2 ** 32) >>> 0){
  const r = seeded(seed), pick = a => a[Math.floor(r() * a.length)];
  const hint = String(answers.hint || '').toLowerCase(), own = String(answers.other?.[1] || '').toLowerCase();
  const pickHint = table => hinted(own, table) || hinted(hint, table);
  let type = TYPE_KEYS[answers.type];
  if (!type){
    const t = own || hint;
    if (/\b(robots?|bots?|androids?|machines?|cyborgs?)\b/.test(own)) type = 'robot';
    else if (own && (hinted(own, ANIMAL_HINTS) || /\b(animals?|pets?|creatures?|dogs?|pupp(y|ies))\b/.test(own))) type = 'animal';
    else if (own && hinted(own, OBJECT_HINTS)) type = 'object';
    else if (/\b(robots?|bots?|tech|cyber)\b/.test(t)) type = 'robot';
    else if (hinted(t, ANIMAL_HINTS) || /\b(animals?|pets?|creatures?|dogs?)\b/.test(t)) type = 'animal';
    else if (hinted(t, OBJECT_HINTS)) type = r() < .6 ? 'object' : pick(TYPE_KEYS);
    else type = pick(TYPE_KEYS);
  }
  const pal = brandPalette(answers.colors, r) || pick(PALETTES);
  let style = STYLE_KEYS[answers.style];
  if (!style) style = /pixel|8.?bit|retro|arcade/.test(hint) ? 'pixel' : /3d|clay|toy|render|soft/.test(hint) ? 'soft3d' : /hand|sketch|draw|crayon|doodle|pencil/.test(hint) ? 'hand' : 'flat';
  return {
    seed, type, pal,
    species: pickHint(ANIMAL_HINTS) || pick(SPECIES), object: pickHint(OBJECT_HINTS) || pick(OBJECTS), shell: pal.brand ? mix(pal.main, '#ffffff', .9) : pick(ROBOT_SHELL),
    personality: answers.personality >= 0 ? answers.personality : Math.floor(r() * 4),
    voice: answers.voice >= 0 ? answers.voice : Math.floor(r() * 3),
    style,
    eyes: pick(['big', 'dot', 'sparkle', 'big']),
    antenna: pick(['ball', 'bolt', 'star']),
    lean: (r() - .5) * 6,
    name: pick(NAMES)
  };
}

export function drawMascot(spec){
  const {pal, style} = spec, id = 'm' + spec.seed.toString(36);
  const soft = style === 'soft3d', hand = style === 'hand';
  const grads = new Map();
  const paint = c => {
    if (hand) c = mix(c, '#f6ecd8', .18);
    if (!soft) return c;
    if (!grads.has(c)) grads.set(c, `${id}g${grads.size}`);
    return `url(#${grads.get(c)})`;
  };
  const out = [];
  const P = (d, fill, extra = '') => out.push(`<path d="${d}" fill="${fill === 'none' ? 'none' : paint(fill)}"${extra}/>`);
  const N = (d, fill, extra = '') => out.push(`<path d="${d}" fill="${fill}" stroke="none"${extra}/>`);   // no outline, no shading
  const L = (d, color = INK, w = 5) => out.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const shine = (cx, cy, rx, ry, rot = -25) => { if (style !== 'pixel') N(E(cx, cy, rx, ry), '#ffffff', ` opacity="${soft ? .75 : .55}" transform="rotate(${rot} ${cx} ${cy})"`); };

  let A;   // anchors for the face + accessories
  const {main, dark, belly, accent} = pal;

  if (spec.type === 'animal'){
    const sp = spec.species;
    const bodyC = sp === 'chick' ? '#ffd34d' : main, bellyC = sp === 'chick' ? '#fff3c4' : belly;
    const feetC = sp === 'chick' ? '#f2983c' : darken(bodyC, .12);
    // tail
    if (sp === 'fox'){ P('M150 196 C196 196 214 158 204 126 C196 150 178 160 150 170z', bodyC); P('M196 140 C204 128 205 126 204 126 C210 146 206 160 196 172 C200 160 200 150 196 140z', '#fffaf0'); }
    else if (sp === 'cat'){ L('M156 196 C188 200 196 170 186 150 C182 140 192 134 196 142', INK, 17); L('M156 196 C188 200 196 170 186 150 C182 140 192 134 196 142', bodyC, 8); }
    else if (sp === 'dino') P('M150 186 L206 204 L152 214z', bodyC);
    else if (sp === 'bunny') P(E(164, 200, 13), '#ffffff');
    else if (sp === 'chick') P('M156 186 l24 -8 -6 12 10 2 -26 10z', bodyC);
    else if (sp === 'mouse') L('M156 204 C186 214 200 196 192 180', INK, 4);
    // legs + body
    P(R(92, 196, 26, 32, 13), feetC); P(R(122, 196, 26, 32, 13), feetC);
    P(E(120, 180, 48, 42), bodyC);
    N(E(120, 190, 28, 24), bellyC);
    // arms: one down, one waving
    P(E(80, 182, 12, 22), bodyC, ' transform="rotate(25 80 182)"');
    P(E(165, 148, 12, 22), bodyC, ' transform="rotate(-35 165 148)"');
    L('M184 120 q8 6 6 16 M192 114 q12 10 9 24', INK, 3.5);
    // ears behind the head
    if (sp === 'cat'){ P('M58 78 L66 22 L102 50z', bodyC); P('M182 78 L174 22 L138 50z', bodyC); N('M68 64 L72 36 L90 52z', lighten(accent, .55)); N('M172 64 L168 36 L150 52z', lighten(accent, .55)); }
    if (sp === 'fox'){ P('M54 82 L58 14 L106 48z', bodyC); P('M186 82 L182 14 L134 48z', bodyC); N('M64 66 L66 32 L92 50z', '#3a2418', ' opacity=".8"'); N('M176 66 L174 32 L148 50z', '#3a2418', ' opacity=".8"'); }
    if (sp === 'bear'){ P(E(66, 52, 20), bodyC); P(E(174, 52, 20), bodyC); N(E(66, 54, 10), bellyC); N(E(174, 54, 10), bellyC); }
    if (sp === 'mouse'){ P(E(60, 50, 30), bodyC); P(E(180, 50, 30), bodyC); N(E(60, 52, 18), lighten(accent, .6)); N(E(180, 52, 18), lighten(accent, .6)); }
    if (sp === 'bunny'){ P(E(92, 10, 15, 40), bodyC, ' transform="rotate(-12 92 40)"'); P(E(148, 10, 15, 40), bodyC, ' transform="rotate(12 148 40)"'); N(E(92, 14, 7, 28), lighten(accent, .6), ' transform="rotate(-12 92 40)"'); N(E(148, 14, 7, 28), lighten(accent, .6), ' transform="rotate(12 148 40)"'); }
    if (sp === 'dino'){ for (const [x, y, a] of [[78, 52, -40], [100, 40, -15], [124, 36, 5], [148, 42, 25], [168, 56, 45]]) P(`M${x - 11} ${y + 8} L${x} ${y - 16} L${x + 11} ${y + 8}z`, accent, ` transform="rotate(${a} ${x} ${y})"`); }
    if (sp === 'chick'){ P('M114 40 C106 20 116 10 122 22 C126 8 140 14 130 38z', bodyC); }
    // head
    P(E(120, 100, 76, 66), bodyC);
    shine(80, 70, 16, 9);
    if (sp === 'fox') N('M64 112 C80 150 160 150 176 112 C160 126 142 132 120 132 C98 132 80 126 64 112z', '#fffaf0');
    const muzzle = sp !== 'chick';
    if (muzzle && sp !== 'fox') N(E(120, 130, 25, 16), bellyC);
    if (sp === 'chick') P('M108 124 L120 116 L132 124 L120 136z', '#f2983c');
    else if (sp === 'dino'){ N(E(113, 122, 2.5), INK); N(E(127, 122, 2.5), INK); }
    else P(E(120, 121, 7, 5), '#3a2418');
    A = {eyeY: 104, eyeL: 90, eyeR: 150, eyeR0: 15, mouthY: sp === 'chick' ? 144 : 136, top: [120, 36], brow: 80, neck: [120, 150], neckW: 44, cheekY: 124, cheekX: [70, 170], badge: [120, 192], headband: 62};
  }

  else if (spec.type === 'robot'){
    const shell = spec.shell, visor = '#1d2440';
    // legs + boots
    P(R(96, 196, 20, 26, 6), shell); P(R(124, 196, 20, 26, 6), shell);
    P(R(90, 214, 30, 16, 8), accent); P(R(120, 214, 30, 16, 8), accent);
    // body
    P(R(80, 140, 80, 66, 24), shell);
    P(E(120, 172, 17), main); N(bolt(120, 172, 1.1), '#ffffff');
    // arms
    P(R(56, 150, 18, 44, 9), shell, ' transform="rotate(16 65 150)"'); P(E(58, 196, 11), main);
    P(R(166, 108, 18, 44, 9), shell, ' transform="rotate(-24 175 150)"'); P(E(196, 112, 11), main);
    L('M206 92 q10 6 8 16 M214 84 q14 10 10 26', INK, 3.5);
    // antenna
    L('M120 42 V18', INK, 5);
    if (spec.antenna === 'ball') P(E(120, 14, 9), accent);
    else if (spec.antenna === 'bolt') P(bolt(120, 12, 1.25), '#ffc93c');
    else P(star4(120, 12, 13), '#ffc93c');
    // ear pods + head
    P(R(32, 76, 22, 40, 10), main); P(R(186, 76, 22, 40, 10), main);
    P(R(44, 40, 152, 112, 44), shell);
    shine(78, 58, 18, 8, -15);
    P(R(62, 62, 116, 74, 34), visor);
    N(R(70, 66, 40, 10, 5), '#ffffff', ' opacity=".18"');
    A = {eyeY: 96, eyeL: 96, eyeR: 144, eyeR0: 13, mouthY: 118, top: [120, 40], brow: 0, neck: [120, 142], neckW: 50, cheekY: 112, cheekX: [76, 164], badge: [120, 172], headband: 48, robot: true};
  }

  else {   // object with a face
    const o = spec.object;
    const limbs = (y1, y2, xl, xr) => {
      L(`M${xl} ${y1} q-24 6 -30 30`, INK, 5); L(`M${xr} ${y1 - 24} q22 -6 30 -34`, INK, 5);
      P(E(xl - 30, y1 + 32, 10), '#ffffff'); P(E(xr + 30, y1 - 60, 10), '#ffffff');
      L(`M${xr + 44} ${y1 - 80} q8 6 6 16 M${xr + 52} ${y1 - 88} q12 10 9 24`, INK, 3.5);
      L(`M108 ${y2} v22 M132 ${y2} v22`, INK, 5);
      P(R(92, y2 + 18, 26, 14, 7), accent); P(R(124, y2 + 18, 26, 14, 7), accent);
    };
    if (o === 'mug'){
      limbs(170, 208, 60, 180);
      P('M196 104 C230 104 230 168 192 168 L192 152 C210 152 210 120 196 120z', main);
      P('M56 70 L184 70 L176 196 C176 208 166 212 156 212 L84 212 C74 212 64 208 64 196z', main);
      N('M60 98 L180 98 L178 118 L62 118z', belly, ' opacity=".9"');
      P(E(120, 70, 64, 14), darken(main, .2));
      N(E(120, 72, 56, 9), '#6b3f22');
      L('M96 52 q-8 -12 0 -22 q8 -10 0 -22 M124 50 q-8 -12 0 -22 q8 -10 0 -22', '#c9b8a8', 4);
      shine(74, 150, 6, 22, 5);
      A = {eyeY: 144, eyeL: 96, eyeR: 144, eyeR0: 13, mouthY: 172, top: [120, 56], brow: 124, neck: [120, 212], neckW: 0, cheekY: 162, cheekX: [80, 160], badge: [150, 196], headband: 0};
    } else if (o === 'box'){
      limbs(166, 206, 52, 188);
      P('M52 86 L120 60 L188 86 L188 196 L120 220 L52 196z', '#d9a66a');
      P('M52 86 L120 112 L188 86 L120 60z', lighten('#d9a66a', .25));
      L('M120 112 V220', INK, 4);
      N('M104 66 L172 92 L172 104 L104 78z', accent, ' opacity=".85"');
      N(R(0, 0, 40, 22, 4), '#fffaf0', ' transform="translate(134 182) skewY(-20)"');
      A = {eyeY: 146, eyeL: 74, eyeR: 104, eyeR0: 11, mouthY: 172, top: [120, 58], brow: 128, neck: [0, 0], neckW: 0, cheekY: 162, cheekX: [64, 112], badge: [0, 0], headband: 0, small: true};
    } else if (o === 'bulb'){
      limbs(168, 214, 70, 170);
      P(R(96, 170, 48, 40, 8), '#a9b0bd');
      L('M96 182 h48 M96 194 h48', INK, 3);
      P('M120 20 C172 20 194 60 186 98 C180 126 156 140 150 170 L90 170 C84 140 60 126 54 98 C46 60 68 20 120 20z', '#ffe066');
      N(E(120, 84, 44, 40), '#fff7c2', ' opacity=".8"');
      shine(84, 52, 14, 8);
      L('M18 70 l14 4 M222 70 l-14 4 M40 22 l10 10 M200 22 l-10 10', '#e8b33c', 5);
      A = {eyeY: 96, eyeL: 96, eyeR: 144, eyeR0: 13, mouthY: 124, top: [120, 22], brow: 76, neck: [120, 172], neckW: 50, cheekY: 114, cheekX: [76, 164], badge: [0, 0], headband: 52};
    } else if (o === 'pot'){
      limbs(170, 210, 66, 176);
      L('M120 92 V40', '#3f7a2c', 6);
      P('M120 56 C96 34 70 44 66 60 C90 70 110 66 120 56z', '#73b14f'); P('M120 46 C140 20 170 26 176 42 C154 56 132 54 120 46z', '#a9d160');
      P('M60 92 L180 92 L168 206 C168 212 162 216 154 216 L86 216 C78 216 72 212 72 206z', main);
      P(R(52, 82, 136, 28, 10), darken(main, .12));
      shine(80, 150, 6, 22, 5);
      A = {eyeY: 146, eyeL: 98, eyeR: 142, eyeR0: 12, mouthY: 174, top: [120, 40], brow: 126, neck: [120, 216], neckW: 0, cheekY: 162, cheekX: [80, 160], badge: [0, 0], headband: 0};
    } else if (o === 'cloud'){
      limbs(168, 192, 52, 188);
      P('M64 192 C30 192 22 150 50 138 C40 100 84 84 104 104 C110 66 166 64 176 102 C208 96 226 130 206 154 C224 170 210 196 184 192z', lighten(main, .75));
      shine(90, 112, 16, 8);
      A = {eyeY: 140, eyeL: 98, eyeR: 142, eyeR0: 13, mouthY: 166, top: [130, 74], brow: 120, neck: [0, 0], neckW: 0, cheekY: 158, cheekX: [76, 164], badge: [0, 0], headband: 0};
    } else {
      limbs(150, 194, 46, 194);
      P('M120 22 L148 82 L214 90 L164 134 L178 200 L120 166 L62 200 L76 134 L26 90 L92 82z', '#ffd34d');
      shine(100, 80, 10, 6);
      A = {eyeY: 116, eyeL: 100, eyeR: 140, eyeR0: 11, mouthY: 140, top: [120, 24], brow: 98, neck: [0, 0], neckW: 0, cheekY: 132, cheekX: [86, 154], badge: [0, 0], headband: 0, small: true};
    }
  }

  /* ---------- face ---------- */
  const {eyeY, eyeL, eyeR, eyeR0: er, mouthY} = A, P_ = spec.personality;
  const eyeInk = A.robot ? '#61e7ff' : INK;
  const eyeStyle = A.robot ? (P_ === 1 ? 'happy' : 'robot') : (P_ === 3 ? 'sparkle' : P_ === 1 ? 'calm' : spec.eyes);
  for (const x of [eyeL, eyeR]){
    if (eyeStyle === 'happy') L(`M${x - er * .8} ${eyeY + 3} q${er * .8} ${-er * 1.2} ${er * 1.6} 0`, eyeInk, A.robot ? 6 : 5);
    else if (eyeStyle === 'robot'){ N(E(x, eyeY, er * .8, er), eyeInk); N(E(x - 3, eyeY - 5, 3), '#ffffff', ' opacity=".9"'); }
    else if (eyeStyle === 'calm'){ L(`M${x - er * .8} ${eyeY} q${er * .8} ${er * .9} ${er * 1.6} 0`, eyeInk, 5); }
    else if (eyeStyle === 'big'){ out.push(`<path d="${E(x, eyeY, er * .85, er)}" fill="#fff" stroke="${INK}" stroke-width="3"/>`); N(E(x + 1.5, eyeY + 2, er * .52, er * .62), INK); N(E(x + 4, eyeY - 3, er * .2), '#fff'); N(E(x - 1, eyeY + 6, er * .1), '#fff'); }
    else if (eyeStyle === 'sparkle'){ N(E(x, eyeY, er * .62, er * .8), INK); N(star4(x + 3, eyeY - 4, er * .42), '#fff'); N(E(x - 3, eyeY + 5, 1.6), '#fff'); }
    else { N(E(x, eyeY, er * .45, er * .58), INK); N(E(x + 2, eyeY - 3, 2.2), '#fff'); }
  }
  // cheeks
  if (!A.robot) for (const x of A.cheekX) N(E(x, A.cheekY, 10, 6), '#ff8f8f', ' opacity=".55"');
  else for (const x of A.cheekX) N(E(x, A.cheekY, 7, 4), '#ff7aa2', ' opacity=".75"');
  // mouth by personality
  const mi = A.robot ? '#61e7ff' : INK, mx = (eyeL + eyeR) / 2, mw = A.small ? 8 : 11;
  if (P_ === 0){ P(`M${mx - mw * 1.2} ${mouthY - 4} h${mw * 2.4} q0 ${mw * 1.8} ${-mw * 1.2} ${mw * 1.8} q${-mw * 1.2} 0 ${-mw * 1.2} ${-mw * 1.8}z`, A.robot ? '#61e7ff' : '#c8402c'); if (!A.robot) N(`M${mx - mw * .6} ${mouthY + mw * 1.1} q${mw * .6} ${-mw * .7} ${mw * 1.2} 0 q0 ${mw * .5} ${-mw * .6} ${mw * .5} q${-mw * .6} 0 ${-mw * .6} ${-mw * .5}z`, '#f6908a'); }
  else if (P_ === 1) L(`M${mx - mw * .8} ${mouthY - 2} q${mw * .8} ${mw * .7} ${mw * 1.6} 0`, mi, 4.5);
  else if (P_ === 2){ L(`M${mx - mw} ${mouthY - 3} q${mw * .5} ${mw * .7} ${mw} 0 q${mw * .5} ${mw * .7} ${mw} 0`, mi, 4.5); if (!A.robot) out.push(`<path d="${R(mx - 3.5, mouthY - 2, 7, 6, 1.5)}" fill="#fff" stroke="${INK}" stroke-width="2"/>`); }
  else { P(`M${mx - mw * 1.5} ${mouthY - 5} h${mw * 3} q0 ${mw * 1.6} ${-mw * 1.5} ${mw * 1.6} q${-mw * 1.5} 0 ${-mw * 1.5} ${-mw * 1.6}z`, A.robot ? '#61e7ff' : '#c8402c'); if (!A.robot) N(`M${mx - mw * 1.3} ${mouthY - 4} h${mw * 2.6} v4 h${-mw * 2.6}z`, '#fff'); }
  // witty voice: one cocked eyebrow
  if (spec.voice === 1 && A.brow) L(`M${eyeR - er} ${A.brow - 6} q${er} -10 ${er * 2} 2`, INK, 4);

  /* ---------- accessories ---------- */
  const [tx, ty] = A.top;
  if (P_ === 0){   // party hat + confetti
    P(`M${tx - 26} ${ty + 6} L${tx + 8} ${ty - 54} L${tx + 26} ${ty + 2}z`, accent, ` transform="rotate(-14 ${tx} ${ty})"`);
    N(`M${tx - 12} ${ty - 16} l24 4 -4 8 -26 -4z M${tx - 2} ${ty - 36} l14 2 -3 6 -14 -2z`, '#ffffff', ` opacity=".7" transform="rotate(-14 ${tx} ${ty})"`);
    P(E(tx - 6, ty - 56, 8), '#ffd34d');
    for (const [x, y, c, a] of [[28, 40, '#ff7aa2', 20], [212, 60, '#5cc6a0', -30], [36, 132, '#ffd34d', 50], [206, 180, '#4f8ff0', 10]]) N(R(x, y, 10, 5, 2), c, ` transform="rotate(${a} ${x} ${y})"`);
  } else if (P_ === 1){   // round glasses
    for (const x of [eyeL, eyeR]) out.push(`<path d="${E(x, eyeY, er + 9)}" fill="#ffffff" fill-opacity=".18" stroke="${INK}" stroke-width="4"/>`);
    L(`M${eyeL + er + 9} ${eyeY} H${eyeR - er - 9}`, INK, 4);
  } else if (P_ === 2){   // square nerd glasses + bow tie
    for (const x of [eyeL, eyeR]) out.push(`<path d="${R(x - er - 9, eyeY - er - 6, (er + 9) * 2, (er + 6) * 2, 6)}" fill="#ffffff" fill-opacity=".18" stroke="${INK}" stroke-width="4.5"/>`);
    L(`M${eyeL + er + 9} ${eyeY - 2} H${eyeR - er - 9}`, INK, 4.5);
    if (A.neckW){ const [nx, ny] = A.neck; P(`M${nx} ${ny} l-22 -12 v24z M${nx} ${ny} l22 -12 v24z`, '#e5483b'); P(E(nx, ny, 6), darken('#e5483b', .2)); }
  } else {   // hype: sweatband + sparkles
    if (A.headband){ P(`M${tx - 66} ${A.headband + 14} Q${tx} ${A.headband - 14} ${tx + 66} ${A.headband + 14} L${tx + 64} ${A.headband + 30} Q${tx} ${A.headband + 2} ${tx - 64} ${A.headband + 30}z`, '#e5483b'); N(`M${tx - 60} ${A.headband + 20} Q${tx} ${A.headband - 6} ${tx + 60} ${A.headband + 20} L${tx + 60} ${A.headband + 24} Q${tx} ${A.headband - 2} ${tx - 60} ${A.headband + 24}z`, '#ffffff'); }
    for (const [x, y, s] of [[30, 54, 12], [214, 40, 9], [22, 150, 8], [222, 150, 11]]) P(star4(x, y, s), '#ffd34d');
  }
  // voice extras: warm -> scarf, short & sweet -> heart badge
  if (spec.voice === 2 && A.neckW && P_ !== 2){ const [nx, ny] = A.neck; P(R(nx - A.neckW, ny - 10, A.neckW * 2, 18, 9), accent); P(R(nx + A.neckW * .3, ny - 2, 16, 36, 6), accent, ` transform="rotate(-10 ${nx} ${ny})"`); }
  if (spec.voice === 0 && A.badge[0]) { const [bx, by] = A.badge; P(`M${bx} ${by + 10} l-11 -11 a6.5 6.5 0 0 1 11 -7 a6.5 6.5 0 0 1 11 7z`, '#ff5d73'); }

  /* ---------- wrap by style ---------- */
  let defs = '', wrapOpen, wrapClose = '</g>';
  if (soft){
    for (const [c, gid] of grads) defs += `<radialGradient id="${gid}" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="${lighten(c, .45)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${darken(c, .22)}"/></radialGradient>`;
    defs += `<filter id="${id}s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#3a2418" flood-opacity=".22"/></filter>`;
    wrapOpen = `<g filter="url(#${id}s)" stroke="${darken(pal.main, .45)}" stroke-opacity=".28" stroke-width="2" stroke-linejoin="round">`;
  } else if (hand){
    defs += `<filter id="${id}h" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${spec.seed % 97}"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>`;
    defs += `<pattern id="${id}p" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0 V7" stroke="#5a3a22" stroke-width="1.4" opacity=".35"/></pattern>`;
    wrapOpen = `<g filter="url(#${id}h)" stroke="#4a3426" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">`;
  } else {
    wrapOpen = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round">`;
  }
  const hatch = hand ? `<path d="M40 200 C80 236 170 236 206 196 L206 236 L40 236z" fill="url(#${id}p)" stroke="none" filter="url(#${id}h)"/>` : '';
  const ground = `<ellipse cx="120" cy="236" rx="70" ry="9" fill="#6e4121" opacity="${soft ? .16 : .12}"/>`;
  const tilt = `transform="rotate(${spec.lean.toFixed(1)} 120 230)"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -44 240 290" width="480" height="580"><defs>${defs}</defs>${ground}<g ${tilt}>${wrapOpen}${out.join('')}${wrapClose}${hatch}</g></svg>`;
}

/** Paint the mascot to a canvas (pixel style is rasterised small, then scaled up crisp). */
// trim to the drawn pixels and place the mascot in the middle of a square, so every crop (photo, avatar, launcher) is centred
function bbox(cv){
  const w = cv.width, h = cv.height, a = cv.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y*w + x)*4 + 3] > 24){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : {x:x0, y:y0, w:x1 - x0 + 1, h:y1 - y0 + 1};
}
// the mascot always sits in the middle of a square, so every crop (photo, avatar, launcher) is centred
export async function mascotCanvas(spec, size = 1024, pad = .07){
  const pixel = spec.style === 'pixel';
  const svg = drawMascot(pixel ? {...spec, style:'flat'} : spec);
  const url = URL.createObjectURL(new Blob([svg], {type:'image/svg+xml'}));
  try {
    const img = new Image(); img.decoding = 'async'; img.src = url;
    await img.decode();
    const out = document.createElement('canvas'); out.width = out.height = size;
    const c = out.getContext('2d');
    if (pixel){
      // a 72px-tall sprite, posterized, then blown up by a whole number so every pixel stays square and crisp
      const sh = 72, sw = Math.round(sh * 240 / 290), sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
      const sx = sc.getContext('2d'); sx.drawImage(img, 0, 0, sw, sh);
      const d = sx.getImageData(0, 0, sw, sh), a = d.data;
      for (let i = 0; i < a.length; i += 4){
        if (a[i + 3] < 110){ a[i + 3] = 0; continue; }
        a[i + 3] = 255;
        for (let k = 0; k < 3; k++) a[i + k] = Math.round(a[i + k] / 32) * 32;
      }
      sx.putImageData(d, 0, 0);
      const b = bbox(sc); if (!b) return out;
      const k = Math.max(1, Math.floor(size * (1 - pad*2) / Math.max(b.w, b.h)));
      c.imageSmoothingEnabled = false;
      c.drawImage(sc, b.x, b.y, b.w, b.h, Math.round((size - b.w*k) / 2), Math.round((size - b.h*k) / 2), b.w*k, b.h*k);
      return out;
    }
    // measure on a small proof, then draw the vector art straight at its final size (no second resample)
    const pw = 240, ph = 290, proof = document.createElement('canvas'); proof.width = pw; proof.height = ph;
    proof.getContext('2d').drawImage(img, 0, 0, pw, ph);
    const b = bbox(proof); if (!b) return out;
    const k = size * (1 - pad*2) / Math.max(b.w + 2, b.h + 2);
    const ox = (size - (b.w + 2)*k) / 2 - (b.x - 1)*k, oy = (size - (b.h + 2)*k) / 2 - (b.y - 1)*k;
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, ox, oy, pw*k, ph*k);
    return out;
  } finally { URL.revokeObjectURL(url); }
}
