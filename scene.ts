// scene.ts — "The Usual Suspect".
//
// A proud orange cat sits for its mugshot inside a chalk outline on a teal
// wall of height-chart stripes. The evidence is all around it and none of it
// is subtle: an overturned coffee cup, a spreading puddle, a trail of wet
// pawprints walking away, two plain evidence markers, coffee on one front
// paw and a drip on its chin. The cat, chin up and half-lidded, is looking
// sideways at the cup and pretending none of it happened. No text anywhere.

import {
  Canvas,
  arcPoints,
  below,
  capsule,
  circle,
  dashedEllipseRing,
  ellipse,
  hex,
  polygon,
  roundedRect,
  stroke,
  union,
  type RGB,
  type Sdf,
} from "./paint.ts";

const WALL_TOP = hex("#0e524c");
const WALL_BOTTOM = hex("#0a403c");
const FLOOR_TOP = hex("#0a3833");
const FLOOR_BOTTOM = hex("#062623");
const SPOTLIGHT = hex("#1b8271");
const CHALK = hex("#f4f1e2");
const SHADOW = hex("#04211e");
const COFFEE = hex("#4a2c17");
const COFFEE_LIGHT = hex("#7d5230");
const PRINT = hex("#6e4525");
const CUP_WHITE = hex("#f7f2e7");
const CUP_SHADE = hex("#d8d0bd");
const RED = hex("#c8402e");
const MARKER = hex("#f5c518");
const MARKER_SHADE = hex("#cf9a0a");
const ORANGE = hex("#e8862e");
const ORANGE_DARK = hex("#c4651a");
const ORANGE_DEEP = hex("#a85412");
const CREAM = hex("#fbe8cf");
const PINK = hex("#e88ca0");
const NOSE = hex("#d96b84");
const EYE_WHITE = hex("#fff8ee");
const IRIS = hex("#f2b33d");
const PUPIL = hex("#2a1a10");
const MOUTH = hex("#7a3b1e");
const GOLD = hex("#f0b429");
const WHITE = hex("#ffffff");

type Bounds = [number, number, number, number];

export function drawScene(): Canvas {
  const c = new Canvas(1024, 1024);
  const paint = (
    sdf: Sdf,
    colour: RGB,
    bounds: Bounds,
    alpha = 1,
    clip: Sdf | null = null,
  ): void => c.paint(sdf, colour, bounds, alpha, clip);

  // ---- room: teal mugshot wall over a darker floor -----------------------
  c.gradientBand(0, 744, WALL_TOP, WALL_BOTTOM);
  paint(ellipse(512, 470, 440, 480), SPOTLIGHT, [40, 0, 984, 970], 0.05);
  paint(ellipse(512, 470, 380, 420), SPOTLIGHT, [100, 20, 924, 910], 0.05);
  paint(ellipse(512, 470, 320, 360), SPOTLIGHT, [160, 80, 864, 850], 0.05);
  // Height-chart stripes on the wall, deliberately numberless.
  for (let y = 96; y < 744; y += 118) {
    paint(
      roundedRect(512, y, 512, 5, 5),
      WHITE,
      [0, y - 8, 1024, y + 8],
      0.07,
    );
  }
  c.gradientBand(744, 1024, FLOOR_TOP, FLOOR_BOTTOM);
  paint(roundedRect(512, 744, 512, 3, 3), WHITE, [0, 738, 1024, 750], 0.1);

  // ---- floor shadow and the chalk outline --------------------------------
  paint(ellipse(512, 878, 368, 64), SHADOW, [120, 800, 904, 956], 0.5);
  const chalk = dashedEllipseRing(512, 844, 384, 104, 10, 16, 9, 4);
  paint(chalk, CHALK, [108, 722, 916, 966], 0.92);

  // ---- spilled coffee ------------------------------------------------------
  const puddle = union(
    ellipse(302, 862, 152, 34),
    ellipse(424, 878, 122, 28),
    ellipse(198, 844, 82, 24),
    ellipse(512, 888, 74, 20),
  );
  paint(puddle, COFFEE, [100, 800, 620, 920], 0.96);
  paint(
    stroke(arcPoints(330, 856, 120, 22, 195, 320), 7),
    COFFEE_LIGHT,
    [200, 820, 470, 890],
    0.55,
  );
  // Splatter droplets flung clear of the main spill.
  const splatter: Array<[number, number, number]> = [
    [140, 892, 11],
    [176, 916, 8],
    [560, 852, 9],
    [604, 884, 7],
    [262, 812, 8],
    [470, 826, 6],
  ];
  for (const [x, y, r] of splatter) {
    paint(circle(x, y, r), COFFEE, [x - r - 2, y - r - 2, x + r + 2, y + r + 2], 0.9);
  }

  // ---- wet pawprint trail walking away to the right -----------------------
  const prints: Array<[number, number, number]> = [
    [700, 912, 0.95],
    [798, 868, 0.8],
    [884, 924, 0.62],
    [958, 880, 0.46],
  ];
  for (const [x, y, a] of prints) {
    paint(ellipse(x, y, 22, 16), PRINT, [x - 26, y - 20, x + 26, y + 20], a);
    const toes: Array<[number, number]> = [
      [-24, -17],
      [-9, -26],
      [9, -26],
      [24, -17],
    ];
    for (const [dx, dy] of toes) {
      paint(
        circle(x + dx, y + dy, 8),
        PRINT,
        [x + dx - 11, y + dy - 11, x + dx + 11, y + dy + 11],
        a,
      );
    }
  }

  // ---- evidence markers (plain yellow tents, no numbers) ------------------
  drawMarker(paint, 118, 922, 1);
  drawMarker(paint, 796, 960, 0.78);

  // ---- the overturned cup ---------------------------------------------------
  const cupBody = roundedRect(186, 808, 70, 55, 20, 8);
  paint(
    stroke(arcPoints(178, 758, 42, 32, 175, 368), 14),
    CUP_WHITE,
    [110, 712, 250, 800],
  );
  paint(cupBody, CUP_WHITE, [100, 738, 272, 880]);
  paint(capsule(186, 754, 186, 862, 16), RED, [162, 742, 210, 874], 1, cupBody);
  paint(ellipse(120, 802, 15, 50), CUP_SHADE, [98, 744, 142, 860]);
  paint(ellipse(254, 814, 21, 52), CUP_SHADE, [228, 754, 280, 874]);
  paint(ellipse(254, 814, 13, 41), COFFEE, [236, 766, 272, 862]);
  // Last drip escaping the rim into the puddle.
  paint(circle(270, 862, 8), COFFEE, [258, 850, 282, 874], 0.95);
  paint(circle(278, 886, 5.5), COFFEE, [269, 877, 287, 895], 0.9);

  // ---- haunches and hind paws ----------------------------------------------
  paint(ellipse(380, 760, 120, 98), ORANGE, [250, 650, 510, 870]);
  paint(ellipse(644, 760, 120, 98), ORANGE, [514, 650, 774, 870]);
  paint(ellipse(356, 850, 56, 25), CREAM, [292, 818, 420, 882]);
  paint(ellipse(668, 850, 56, 25), CREAM, [604, 818, 732, 882]);
  paint(stroke([[344, 838], [344, 860]], 5), ORANGE_DEEP, [336, 830, 352, 868], 0.55);
  paint(stroke([[368, 838], [368, 860]], 5), ORANGE_DEEP, [360, 830, 376, 868], 0.55);
  paint(stroke([[656, 838], [656, 860]], 5), ORANGE_DEEP, [648, 830, 664, 868], 0.55);
  paint(stroke([[680, 838], [680, 860]], 5), ORANGE_DEEP, [672, 830, 688, 868], 0.55);

  // ---- body, cream belly, side stripes --------------------------------------
  const body = ellipse(512, 634, 198, 224);
  paint(body, ORANGE, [300, 396, 724, 872]);
  paint(ellipse(512, 692, 114, 160), CREAM, [388, 522, 636, 862]);
  paint(capsule(332, 596, 392, 612, 12), ORANGE_DARK, [312, 576, 412, 632], 1, body);
  paint(capsule(324, 662, 386, 676, 12), ORANGE_DARK, [304, 642, 406, 696], 1, body);
  paint(capsule(692, 596, 632, 612, 12), ORANGE_DARK, [612, 576, 712, 632], 1, body);
  paint(capsule(700, 662, 638, 676, 12), ORANGE_DARK, [618, 642, 720, 696], 1, body);

  // ---- tail curled around the right haunch, tip resting by the hind paw ------
  const tail = stroke(
    [
      [648, 668],
      [726, 748],
      [752, 832],
      [718, 890],
      [652, 906],
      [598, 900],
    ],
    44,
  );
  paint(tail, ORANGE, [566, 636, 784, 940]);
  // Cream tip, tapered so it grows out of the tail.
  paint(stroke([[640, 905], [610, 902]], 42), CREAM, [578, 874, 668, 934], 1, tail);
  paint(stroke([[610, 902], [592, 899]], 32), CREAM, [566, 878, 634, 926], 1, tail);
  // Tail rings, clipped to the tail itself.
  paint(capsule(752, 800, 728, 846, 10), ORANGE_DARK, [710, 784, 770, 862], 1, tail);
  paint(capsule(702, 876, 666, 896, 10), ORANGE_DARK, [648, 860, 720, 914], 1, tail);

  // ---- front legs and paws ------------------------------------------------------
  // Orange legs against the cream belly, separated by a soft side shade;
  // only the paws themselves are cream.
  paint(capsule(466, 700, 466, 846, 34), ORANGE, [424, 658, 508, 890]);
  paint(capsule(558, 700, 558, 846, 34), ORANGE, [516, 658, 600, 890]);
  paint(stroke([[436, 736], [436, 836]], 6), ORANGE_DEEP, [426, 726, 446, 846], 0.22);
  paint(stroke([[588, 736], [588, 836]], 6), ORANGE_DEEP, [578, 726, 598, 846], 0.22);
  // Small cream chest tuft between the leg tops.
  paint(
    polygon([
      [476, 636],
      [548, 636],
      [512, 732],
    ]),
    CREAM,
    [466, 626, 558, 742],
  );
  paint(ellipse(462, 858, 50, 27), CREAM, [404, 824, 520, 892]);
  const stainedPaw = ellipse(562, 858, 50, 27);
  paint(stainedPaw, CREAM, [504, 824, 620, 892]);
  // The tell: coffee soaked into the right paw, with a drip streak up the leg.
  const stain = union(
    ellipse(578, 866, 34, 20),
    ellipse(548, 850, 22, 15),
    circle(596, 848, 11),
  );
  paint(stain, COFFEE, [518, 830, 620, 894], 0.55, stainedPaw);
  paint(stroke([[448, 844], [448, 868]], 5), ORANGE_DEEP, [440, 836, 456, 876], 0.55);
  paint(stroke([[476, 844], [476, 868]], 5), ORANGE_DEEP, [468, 836, 484, 876], 0.55);
  paint(stroke([[548, 844], [548, 868]], 5), MOUTH, [540, 836, 556, 876], 0.6);
  paint(stroke([[576, 844], [576, 868]], 5), MOUTH, [568, 836, 584, 876], 0.6);

  // ---- ears -------------------------------------------------------------------
  paint(polygon([[400, 306], [370, 164], [490, 240]]), ORANGE, [356, 150, 504, 320]);
  paint(polygon([[624, 306], [654, 164], [534, 240]]), ORANGE, [520, 150, 668, 320]);
  paint(polygon([[410, 276], [394, 196], [464, 244]]), PINK, [384, 186, 474, 286]);
  paint(polygon([[614, 276], [630, 196], [560, 244]]), PINK, [550, 186, 640, 286]);

  // ---- head ---------------------------------------------------------------------
  const head = ellipse(512, 404, 174, 154);
  paint(head, ORANGE, [326, 238, 698, 570]);
  // Forehead tabby stripes.
  paint(capsule(512, 256, 512, 312, 10), ORANGE_DARK, [494, 240, 530, 328], 1, head);
  paint(capsule(460, 264, 470, 316, 10), ORANGE_DARK, [442, 248, 488, 332], 1, head);
  paint(capsule(564, 264, 554, 316, 10), ORANGE_DARK, [536, 248, 582, 332], 1, head);
  // Cheek stripes.
  paint(capsule(354, 428, 410, 440, 8), ORANGE_DARK, [340, 412, 424, 456], 1, head);
  paint(capsule(358, 472, 412, 478, 8), ORANGE_DARK, [344, 456, 426, 494], 1, head);
  paint(capsule(670, 428, 614, 440, 8), ORANGE_DARK, [600, 412, 684, 456], 1, head);
  paint(capsule(666, 472, 612, 478, 8), ORANGE_DARK, [598, 456, 680, 494], 1, head);

  // ---- muzzle, nose, smirk -------------------------------------------------------
  paint(ellipse(512, 480, 94, 64), CREAM, [408, 406, 616, 554]);
  paint(polygon([[491, 444], [533, 444], [512, 470]]), NOSE, [484, 436, 540, 478]);
  paint(stroke([[512, 470], [512, 484]], 5), MOUTH, [504, 462, 520, 492], 0.8);
  // One-sided smirk: the mouth of a cat that regrets nothing.
  paint(
    stroke(arcPoints(520, 478, 44, 25, 8, 148), 6.5),
    MOUTH,
    [466, 446, 576, 514],
  );
  paint(stroke([[562, 492], [576, 482]], 6), MOUTH, [554, 474, 584, 500]);
  // Coffee drip on the chin.
  paint(circle(550, 530, 7.5), COFFEE, [538, 518, 562, 542], 0.9);
  paint(polygon([[544, 526], [556, 526], [550, 510]]), COFFEE, [540, 504, 560, 532], 0.9);

  // ---- eyes: half-lidded, glancing sideways at the cup ---------------------------
  drawEye(paint, 438, 400);
  drawEye(paint, 586, 400);
  // Raised, unbothered brows: high and nearly flat.
  paint(stroke(arcPoints(438, 380, 46, 18, 205, 335), 9), ORANGE_DEEP, [384, 344, 492, 388], 0.85);
  paint(stroke(arcPoints(586, 380, 46, 18, 205, 335), 9), ORANGE_DEEP, [532, 344, 640, 388], 0.85);

  // ---- whiskers ---------------------------------------------------------------------
  const whiskers: Array<[[number, number], [number, number]]> = [
    [[442, 468], [332, 444]],
    [[440, 488], [330, 490]],
    [[444, 506], [350, 534]],
    [[582, 468], [692, 444]],
    [[584, 488], [694, 490]],
    [[580, 506], [674, 534]],
  ];
  for (const [a, b] of whiskers) {
    paint(
      stroke([a, b], 4),
      WHITE,
      [Math.min(a[0], b[0]) - 6, Math.min(a[1], b[1]) - 6, Math.max(a[0], b[0]) + 6, Math.max(a[1], b[1]) + 6],
      0.85,
    );
  }

  // ---- collar and bell ----------------------------------------------------------------
  paint(stroke(arcPoints(512, 468, 152, 124, 24, 156), 21), RED, [348, 540, 676, 612]);
  paint(circle(512, 600, 21), GOLD, [484, 572, 540, 628]);
  paint(stroke([[496, 608], [528, 608]], 5), ORANGE_DEEP, [490, 600, 534, 616], 0.8);
  paint(circle(512, 616, 4.5), ORANGE_DEEP, [504, 608, 520, 624], 0.9);
  paint(circle(504, 592, 5), WHITE, [496, 584, 512, 600], 0.75);

  // ---- chalk outline, front arc in front of the paws ----------------------------------
  paint(below(chalk, 844), CHALK, [108, 844, 916, 966], 0.92);

  return c;
}

type Painter = (
  sdf: Sdf,
  colour: RGB,
  bounds: Bounds,
  alpha?: number,
  clip?: Sdf | null,
) => void;

// A plain yellow evidence tent: front face, shaded side, ridge highlight.
function drawMarker(paint: Painter, cx: number, baseY: number, scale: number): void {
  const w = 34 * scale;
  const h = 58 * scale;
  const side = 26 * scale;
  const lift = 12 * scale;
  paint(
    polygon([
      [cx + w, baseY],
      [cx + w + side, baseY - lift],
      [cx + w * 0.42 + side, baseY - h - lift],
      [cx + w * 0.42, baseY - h],
    ]),
    MARKER_SHADE,
    [cx, baseY - h - lift - 4, cx + w + side + 4, baseY + 4],
  );
  paint(
    polygon([
      [cx - w, baseY],
      [cx + w, baseY],
      [cx + w * 0.42, baseY - h],
      [cx - w * 0.42, baseY - h],
    ]),
    MARKER,
    [cx - w - 4, baseY - h - 4, cx + w + 4, baseY + 4],
  );
  paint(
    stroke(
      [
        [cx - w * 0.42, baseY - h],
        [cx + w * 0.42, baseY - h],
      ],
      5 * scale,
    ),
    WHITE,
    [cx - w, baseY - h - 8, cx + w, baseY - h + 8],
    0.55,
  );
}

// One smug eye: white, big amber iris shifted toward the cup (viewer's
// left), vertical pupil, and a heavy orange lid over the top third.
function drawEye(paint: Painter, cx: number, cy: number): void {
  const white = ellipse(cx, cy, 43, 35);
  paint(white, EYE_WHITE, [cx - 48, cy - 40, cx + 48, cy + 40]);
  paint(circle(cx - 15, cy + 4, 27), IRIS, [cx - 47, cy - 28, cx + 17, cy + 36], 1, white);
  paint(ellipse(cx - 15, cy + 4, 8.5, 19), PUPIL, [cx - 27, cy - 19, cx - 3, cy + 27], 1, white);
  paint(circle(cx - 23, cy - 5, 5.5), WHITE, [cx - 32, cy - 14, cx - 14, cy + 4], 0.95, white);
  // Heavy lid, sitting higher so the sideways glance stays readable.
  paint(ellipse(cx, cy - 40, 48, 34), ORANGE, [cx - 52, cy - 78, cx + 52, cy - 2], 1, white);
  paint(
    stroke(arcPoints(cx, cy + 2, 43, 24, 182, 358), 6.5),
    ORANGE_DEEP,
    [cx - 50, cy - 30, cx + 50, cy + 10],
  );
  // Faint lower lid line.
  paint(
    stroke(arcPoints(cx, cy - 2, 43, 35, 25, 155), 4),
    ORANGE_DEEP,
    [cx - 50, cy + 4, cx + 50, cy + 42],
    0.45,
  );
}
