import { roll } from "./random";

// Low resolution scanlines keep every edge on the same pixel grid.
export function stadium(el: HTMLCanvasElement) {
  const c = el.getContext("2d")!;
  function box(color: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  }
  const rand = (i: number, n: number) => roll(132, String(i), n);
  const ink = "#09132c",
    blue = "#1751c2",
    light = "#42a7ff",
    navy = "#182c68",
    gold = "#ffae35",
    snow = "#fffde3",
    gray = "#94b4d4";
  function poly(color: string, ...p: number[]) {
    const ys = p.filter((_, i) => i % 2);
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const a = [];
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length;
        if (p[i + 1] > y != p[j + 1] > y)
          a.push(
            Math.round(
              p[i] + ((y - p[i + 1]) * (p[j] - p[i])) / (p[j + 1] - p[i + 1]),
            ),
          );
      }
      a.sort((x, y) => x - y);
      for (let j = 0; j < a.length; j += 2)
        box(color, a[j], y, a[j + 1] - a[j], 1);
    }
  }
  const grad = c.createLinearGradient(0, 0, 0, 118);
  ["#182052", "#41327c", "#9650a1", "#f77579", "#ffb04c", "#ffe79a"].forEach(
    (v, i) => grad.addColorStop(i / 5, v),
  );
  c.fillStyle = grad;
  c.fillRect(0, 0, 320, 180);
  for (let i = 0; i < 70; i++)
    box("#ffffff99", rand(i, 320), rand(i + 200, 53), 1, 1);
  for (let y = -21; y <= 21; y++) {
    const r = Math.sqrt(450 - y * y);
    if (y < 5 || y % 4 !== 0) box("#fff1ac", 162 - r, 100 + y, 2 * r, 1);
  }
  for (let i = 0; i < 39; i++) {
    const x = rand(200 + i, 355) - 27,
      y = rand(i + 70, 78) + 18,
      w = rand(i + 129, 40) + 6;
    box("#ff98985c", x, y, w, 2);
    box("#ffbe8855", x - 8, y + 2, w + 19, 1);
  }
  for (let i = 0; i < 80; i++) {
    const x = i * 5,
      y = 89 + rand(i, 21);
    box("#643f77", x, y, 6, 32);
    box("#653875", x + 2, y - 4, 1, 4);
    for (let j = 0; j < 6; j++)
      box("#ffb369", x + rand(i * j, 5), y + j * 3, 1, 1);
  }
  for (let i = 0; i < 320; i++) {
    const top = 116 - Math.floor(Math.abs(i - 160) * 0.16);
    box(ink, i, top, 1, 158 - top);
    for (let j = 1; j < 31; j++)
      box(
        [ink, navy, "#473776", "#eb8365", "#997dac", ink, ink][
          rand(101 * i + j, 7)
        ],
        i,
        top + j,
        1,
        1,
      );
    box("#131733", i, top + 10, 1, 4);
    box("#fa8852", i, top + 12, 1, 1);
  }
  for (const [x, y] of [
    [9, 71],
    [119, 90],
    [278, 48],
  ]) {
    box(ink, x + 9, y, 3, 48);
    box(ink, x - 2, y - 2, 24, 13);
    for (let i = -8; i < 28; i++) box("#fff2bc23", x + i, y - 4, 1, 17);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) box(snow, x + i * 4, y + j * 3, 3, 2);
  }
  for (let i = 0; i < 320; i++)
    for (let j = 0; j < 4; j++)
      box(
        [ink, "#ffd676", navy, "#ee6547"][rand(i + j * 111, 4)],
        i,
        133 + rand(i * j, 16),
        1,
        1,
      );
  box("#29567a", 0, 149, 320, 5);
  box("#ffdb99", 0, 154, 320, 1);
  for (let y = 155; y < 180; y++) {
    box(y % 8 < 4 ? "#107567" : "#146162", 0, y, 320, 1);
    for (let j = 0; j < 46; j++) box("#0e354657", rand(y * j, 320), y, 3, 1);
  }
  for (let x = -80; x < 340; x += 55)
    poly(
      "#a1d5ad",
      x,
      156,
      x + 3,
      156,
      x + 6 + (x - 160) * 0.46,
      180,
      x + (x - 160) * 0.46,
      180,
    );
  // Runner facing left. Trailing arm, wrist tape and glove.
  poly(
    ink,
    239,
    83,
    260,
    78,
    282,
    83,
    286,
    91,
    280,
    99,
    294,
    116,
    297,
    126,
    289,
    139,
    278,
    152,
    264,
    148,
    264,
    137,
    275,
    123,
    253,
    112,
  );
  poly(
    "#8f403b",
    271,
    101,
    277,
    100,
    293,
    119,
    293,
    126,
    283,
    139,
    275,
    134,
    283,
    121,
    267,
    113,
  );
  poly("#f58b4c", 277, 101, 292, 118, 292, 124, 284, 131, 287, 119, 276, 113);
  poly(snow, 269, 135, 276, 130, 286, 136, 280, 143);
  poly(gray, 267, 139, 271, 136, 280, 144, 276, 149, 266, 146);
  // Pants and shoulder pads
  poly(
    ink,
    185,
    180,
    192,
    160,
    212,
    129,
    192,
    80,
    204,
    62,
    243,
    54,
    268,
    64,
    277,
    80,
    272,
    102,
    256,
    111,
    252,
    138,
    270,
    157,
    282,
    180,
  );
  poly(gray, 191, 180, 210, 146, 248, 144, 266, 160, 276, 180);
  poly(snow, 199, 180, 219, 149, 238, 148, 221, 171, 221, 180);
  poly(navy, 252, 150, 259, 155, 274, 180, 265, 180);
  poly(
    blue,
    193,
    87,
    209,
    65,
    244,
    59,
    265,
    68,
    273,
    84,
    268,
    99,
    252,
    105,
    246,
    135,
    209,
    137,
  );
  poly(light, 202, 75, 241, 59, 263, 68, 270, 80, 256, 73, 237, 70, 222, 83);
  poly(
    navy,
    240,
    84,
    249,
    93,
    268,
    99,
    256,
    104,
    247,
    134,
    208,
    138,
    216,
    124,
    235,
    118,
    221,
    113,
    242,
    107,
  );
  poly(
    ink,
    246,
    97,
    254,
    100,
    246,
    129,
    220,
    134,
    234,
    126,
    244,
    123,
    237,
    120,
    248,
    111,
  );
  poly(gold, 248, 82, 275, 87, 273, 92, 247, 87);
  poly(snow, 248, 89, 273, 94, 271, 97, 248, 92);
  poly(snow, 210, 89, 236, 81, 237, 89, 228, 119, 218, 122, 228, 92, 212, 97);
  // Helmet shell and orange centre stripe
  poly(
    ink,
    177,
    44,
    181,
    28,
    192,
    17,
    211,
    12,
    228,
    15,
    241,
    23,
    248,
    36,
    247,
    54,
    237,
    69,
    221,
    74,
    214,
    84,
    198,
    86,
    189,
    78,
    178,
    77,
    173,
    60,
    181,
    56,
  );
  poly(
    gray,
    181,
    45,
    185,
    30,
    193,
    21,
    211,
    16,
    227,
    19,
    238,
    26,
    244,
    37,
    243,
    52,
    234,
    65,
    218,
    69,
    207,
    51,
  );
  poly(
    snow,
    182,
    40,
    187,
    28,
    194,
    22,
    208,
    17,
    225,
    19,
    235,
    26,
    240,
    34,
    216,
    33,
    218,
    43,
    202,
    44,
  );
  poly("#ffffff", 200, 26, 209, 20, 225, 22, 218, 25);
  poly(blue, 184, 37, 190, 25, 204, 18, 211, 17, 197, 27, 192, 38);
  poly(gold, 191, 38, 198, 26, 214, 17, 219, 18, 205, 26, 198, 38);
  poly(ink, 213, 36, 241, 36, 239, 46, 227, 57, 216, 51);
  poly(gold, 218, 39, 237, 38, 228, 44, 235, 43, 220, 52, 225, 46, 218, 46);
  poly("#bb6142", 188, 51, 207, 51, 217, 61, 216, 69, 207, 77, 195, 71);
  poly("#ffad62", 191, 54, 199, 53, 203, 60, 193, 64);
  poly("#236798", 180, 44, 210, 43, 206, 49, 183, 54);
  poly("#72e8fc", 184, 45, 202, 44, 185, 49);
  box(ink, 180, 54, 30, 3);
  box(snow, 211, 54, 7, 7);
  box(navy, 213, 56, 3, 3);
  for (const y of [60, 68, 76]) box(ink, 176 + (y - 60) / 2, y, 34, 3);
  poly(ink, 192, 56, 195, 56, 200, 80, 196, 80);
  poly(gray, 209, 73, 220, 63, 219, 69, 211, 81, 198, 82, 197, 78);
  // Leather ball held against ribs
  poly(
    ink,
    167,
    109,
    171,
    92,
    186,
    82,
    199,
    80,
    211,
    85,
    219,
    101,
    217,
    116,
    209,
    129,
    189,
    142,
    175,
    140,
    166,
    126,
  );
  poly(
    "#a83e2b",
    171,
    110,
    176,
    94,
    190,
    86,
    200,
    85,
    210,
    91,
    215,
    103,
    209,
    120,
    186,
    137,
    177,
    135,
    171,
    124,
  );
  poly("#f37638", 173, 110, 181, 94, 194, 87, 205, 89, 189, 95);
  poly("#642236", 175, 133, 193, 120, 211, 95, 214, 106, 209, 120, 188, 136);
  poly(snow, 178, 95, 183, 91, 197, 95, 211, 106, 209, 113, 196, 101);
  for (let i = 0; i < 4; i++) box("#ffdb93", 183 + i * 3, 116 - i * 4, 6, 2);
  poly(
    ink,
    157,
    115,
    163,
    109,
    173,
    110,
    190,
    126,
    211,
    124,
    215,
    143,
    193,
    153,
    174,
    146,
    159,
    134,
  );
  poly(
    gray,
    162,
    117,
    168,
    114,
    185,
    130,
    195,
    132,
    185,
    145,
    173,
    139,
    162,
    130,
  );
  for (let i = 0; i < 3; i++) box(snow, 163 + i * 4, 116 + i * 6, 12, 4);
  poly(gold, 189, 144, 197, 131, 204, 130, 196, 147);
  for (let i = 0; i < 35; i++)
    box(
      i % 2 ? gold : snow,
      rand(i * 5, 317),
      rand(i * 57, 172),
      (i % 3) + 1,
      1,
    );
}
