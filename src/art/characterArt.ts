import * as THREE from "three";

const texCache = new Map<string, THREE.CanvasTexture>();
const INK = "#101218";

function makeCanvas(size = 1024): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  return [c, ctx];
}

function toTex(key: string, fn: () => HTMLCanvasElement): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const tex = new THREE.CanvasTexture(fn());
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function rrect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawShockEyes(ctx: CanvasRenderingContext2D, lx: number, rx: number, y: number, r = 54) {
  [lx, rx].forEach((x) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 18;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x, y + 4, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawBlinkEyes(ctx: CanvasRenderingContext2D, lx: number, rx: number, y: number) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(lx - 34, y);
  ctx.quadraticCurveTo(lx, y + 18, lx + 34, y);
  ctx.moveTo(rx - 34, y);
  ctx.quadraticCurveTo(rx, y + 18, rx + 34, y);
  ctx.stroke();
}

function drawDotEyes(ctx: CanvasRenderingContext2D, lx: number, rx: number, y: number) {
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(lx, y, 22, 0, Math.PI * 2);
  ctx.arc(rx, y, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.arc(lx - 6, y - 7, 6, 0, Math.PI * 2);
  ctx.arc(rx - 6, y - 7, 6, 0, Math.PI * 2);
  ctx.fill();
}

// =========================================================================
// 1. THOR (INFINITY WAR) — Blonde parted hair, 6 silver chest discs, crimson cape
// =========================================================================
export type ThorExpr = "determined" | "fierce" | "shocked" | "solemn" | "blink";

export function getThorHeadTex(expr: ThorExpr): THREE.CanvasTexture {
  return toTex(`v2-thor-head-${expr}`, () => {
    const [c, ctx] = makeCanvas(1024);

    rrect(ctx, 194, 236, 636, 540, 210);
    const skin = ctx.createLinearGradient(200, 240, 810, 760);
    skin.addColorStop(0.0, "#fae7d4");
    skin.addColorStop(0.65, "#f0ceb0");
    skin.addColorStop(1.0, "#d4a47d");
    ctx.fillStyle = skin;
    ctx.fill();

    ctx.save();
    rrect(ctx, 194, 236, 636, 540, 210);
    ctx.clip();
    // Infinity War short beard along lower jaw
    ctx.fillStyle = "rgba(182, 136, 76, 0.34)";
    ctx.beginPath();
    ctx.ellipse(512, 748, 300, 165, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    rrect(ctx, 194, 236, 636, 540, 210);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Swept blonde Infinity War short hair
    ctx.beginPath();
    ctx.moveTo(166, 530);
    ctx.quadraticCurveTo(154, 218, 502, 174);
    ctx.quadraticCurveTo(856, 188, 852, 514);
    ctx.quadraticCurveTo(812, 480, 782, 456);
    ctx.quadraticCurveTo(748, 355, 662, 324);
    ctx.lineTo(548, 382);
    ctx.lineTo(486, 316);
    ctx.quadraticCurveTo(356, 336, 266, 440);
    ctx.quadraticCurveTo(212, 495, 166, 530);
    ctx.closePath();
    const hair = ctx.createLinearGradient(180, 175, 830, 510);
    hair.addColorStop(0.0, "#f5de86");
    hair.addColorStop(0.55, "#dfb956");
    hair.addColorStop(1.0, "#b48a30");
    ctx.fillStyle = hair;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Eyes & expressions
    if (expr === "fierce") {
      ctx.save();
      ctx.shadowColor = "#42eeff";
      ctx.shadowBlur = 42;
      ctx.fillStyle = "#e8feff";
      ctx.beginPath();
      ctx.ellipse(416, 534, 34, 22, 0.14, 0, Math.PI * 2);
      ctx.ellipse(616, 534, 34, 22, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#33d6ff";
      ctx.beginPath();
      ctx.ellipse(416, 534, 34, 22, 0.14, 0, Math.PI * 2);
      ctx.ellipse(616, 534, 34, 22, -0.14, 0, Math.PI * 2);
      ctx.stroke();
    } else if (expr === "shocked") {
      drawShockEyes(ctx, 412, 618, 530, 52);
    } else if (expr === "blink") {
      drawBlinkEyes(ctx, 418, 616, 536);
    } else {
      drawDotEyes(ctx, 418, 616, 534);
    }

    // Brows
    ctx.strokeStyle = "#3c2b16";
    ctx.lineWidth = 24;
    ctx.beginPath();
    if (expr === "shocked") {
      ctx.moveTo(356, 444);
      ctx.quadraticCurveTo(412, 412, 464, 444);
      ctx.moveTo(566, 444);
      ctx.quadraticCurveTo(618, 412, 674, 444);
    } else if (expr === "solemn") {
      ctx.moveTo(362, 488);
      ctx.lineTo(462, 472);
      ctx.moveTo(672, 488);
      ctx.lineTo(572, 472);
    } else {
      ctx.moveTo(364, 462);
      ctx.lineTo(468, 496);
      ctx.moveTo(668, 462);
      ctx.lineTo(564, 496);
    }
    ctx.stroke();

    // Mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 20;
    if (expr === "fierce") {
      rrect(ctx, 434, 622, 166, 60, 22);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(444, 652);
      ctx.lineTo(590, 652);
      ctx.stroke();
    } else if (expr === "shocked") {
      ctx.fillStyle = "#2b161a";
      ctx.beginPath();
      ctx.ellipse(516, 654, 44, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === "solemn") {
      ctx.beginPath();
      ctx.moveTo(464, 650);
      ctx.quadraticCurveTo(516, 636, 568, 652);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(462, 646);
      ctx.lineTo(570, 646);
      ctx.stroke();
    }
    return c;
  });
}

export function getThorBodyTex(): THREE.CanvasTexture {
  return toTex("v2-thor-body", () => {
    const [c, ctx] = makeCanvas(1024);
    // Flowing crimson cape
    ctx.beginPath();
    ctx.moveTo(272, 165);
    ctx.lineTo(752, 165);
    ctx.lineTo(845, 795);
    ctx.quadraticCurveTo(655, 865, 512, 835);
    ctx.quadraticCurveTo(340, 875, 178, 790);
    ctx.closePath();
    const cape = ctx.createLinearGradient(200, 180, 820, 820);
    cape.addColorStop(0, "#c8262e");
    cape.addColorStop(0.65, "#941820");
    cape.addColorStop(1, "#620e15");
    ctx.fillStyle = cape;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Dark armor capsule
    rrect(ctx, 278, 128, 468, 595, 185);
    const armor = ctx.createLinearGradient(280, 140, 740, 700);
    armor.addColorStop(0, "#2f3852");
    armor.addColorStop(0.6, "#1c2235");
    armor.addColorStop(1, "#121523");
    ctx.fillStyle = armor;
    ctx.fill();
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // 6 silver circular chest discs
    [
      [414, 280], [610, 280],
      [422, 412], [602, 412],
      [432, 536], [592, 536],
    ].forEach(([x, y]) => {
      const dg = ctx.createRadialGradient(x - 14, y - 14, 6, x, y, 48);
      dg.addColorStop(0, "#f8fafc");
      dg.addColorStop(0.55, "#cbd5e1");
      dg.addColorStop(1, "#64748b");
      ctx.beginPath();
      ctx.arc(x, y, 46, 0, Math.PI * 2);
      ctx.fillStyle = dg;
      ctx.fill();
      ctx.lineWidth = 16;
      ctx.strokeStyle = INK;
      ctx.stroke();
    });

    // Stick legs + boots
    ctx.strokeStyle = INK;
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(418, 720);
    ctx.lineTo(400, 845);
    ctx.lineTo(406, 946);
    ctx.lineTo(334, 956);
    ctx.moveTo(606, 720);
    ctx.lineTo(626, 845);
    ctx.lineTo(620, 946);
    ctx.lineTo(692, 956);
    ctx.stroke();
    return c;
  });
}

export function getBentArmTex(
  key: string,
  sleeveColor: string,
  handColor: string,
  bracerColor?: string
): THREE.CanvasTexture {
  return toTex(`v2-arm-${key}`, () => {
    const [c, ctx] = makeCanvas(512);
    // Natural bent elbow pose (shoulder at 95,120 -> elbow 185,295 -> wrist 375,320)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 64;
    ctx.beginPath();
    ctx.moveTo(96, 120);
    ctx.lineTo(185, 288);
    ctx.lineTo(372, 316);
    ctx.stroke();

    ctx.strokeStyle = sleeveColor;
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(96, 120);
    ctx.lineTo(185, 288);
    ctx.lineTo(372, 316);
    ctx.stroke();

    if (bracerColor) {
      ctx.strokeStyle = bracerColor;
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.moveTo(270, 301);
      ctx.lineTo(364, 315);
      ctx.stroke();
    }

    // Mitten hand
    ctx.beginPath();
    ctx.arc(398, 320, 38, 0, Math.PI * 2);
    ctx.fillStyle = handColor;
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = INK;
    ctx.stroke();
    return c;
  });
}

export function getStormbreakerTex(): THREE.CanvasTexture {
  return toTex("v2-stormbreaker", () => {
    const [c, ctx] = makeCanvas(1024);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 86;
    ctx.beginPath();
    ctx.moveTo(275, 920);
    ctx.bezierCurveTo(360, 720, 440, 560, 610, 235);
    ctx.stroke();

    const wood = ctx.createLinearGradient(260, 900, 630, 230);
    wood.addColorStop(0, "#5c361d");
    wood.addColorStop(0.5, "#875330");
    wood.addColorStop(1, "#6e4225");
    ctx.strokeStyle = wood;
    ctx.lineWidth = 50;
    ctx.beginPath();
    ctx.moveTo(275, 920);
    ctx.bezierCurveTo(360, 720, 440, 560, 610, 235);
    ctx.stroke();

    ctx.save();
    ctx.translate(580, 295);
    ctx.rotate(0.46);
    ctx.beginPath();
    ctx.moveTo(-45, -88);
    ctx.lineTo(180, -210);
    ctx.quadraticCurveTo(285, -80, 282, 0);
    ctx.quadraticCurveTo(285, 85, 175, 215);
    ctx.lineTo(-48, 88);
    ctx.lineTo(-195, 108);
    ctx.lineTo(-225, 68);
    ctx.lineTo(-225, -68);
    ctx.lineTo(-195, -108);
    ctx.closePath();

    const steel = ctx.createLinearGradient(-220, -190, 280, 200);
    steel.addColorStop(0, "#475569");
    steel.addColorStop(0.45, "#8093aa");
    steel.addColorStop(0.78, "#cbd5e1");
    steel.addColorStop(1, "#f1f5f9");
    ctx.fillStyle = steel;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Bright beveled axe edge
    ctx.strokeStyle = "#e0f8ff";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(174, -182);
    ctx.quadraticCurveTo(256, 0, 170, 188);
    ctx.stroke();

    // Groot vine bindings
    ctx.strokeStyle = INK;
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.moveTo(-78, -98);
    ctx.lineTo(68, 96);
    ctx.moveTo(64, -96);
    ctx.lineTo(-76, 98);
    ctx.stroke();
    ctx.strokeStyle = "#8a5632";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(-78, -98);
    ctx.lineTo(68, 96);
    ctx.moveTo(64, -96);
    ctx.lineTo(-76, 98);
    ctx.stroke();
    ctx.restore();
    return c;
  });
}

// =========================================================================
// 2. THANOS (INFINITY WAR WAKANDA LORE-ACCURATE!) — Bald ridged purple head,
//    4 vertical chin grooves, sleeveless indigo/gold armor vest, crisp Gauntlet
// =========================================================================
export type ThanosExpr = "smug" | "shocked" | "defeated" | "blink";

export function getThanosHeadTex(expr: ThanosExpr): THREE.CanvasTexture {
  return toTex(`v2-thanos-iw-head-${expr}`, () => {
    const [c, ctx] = makeCanvas(1024);

    // Wide purple Titan skull (lore-accurate bald Infinity War Wakanda look)
    rrect(ctx, 140, 195, 744, 616, 255);
    const skin = ctx.createLinearGradient(150, 200, 860, 790);
    skin.addColorStop(0.0, "#b177cf");
    skin.addColorStop(0.58, "#8c51ab");
    skin.addColorStop(1.0, "#562973");
    ctx.fillStyle = skin;
    ctx.fill();

    // Subtle specular dome highlight + heavy furrowed forehead brow ridge
    ctx.save();
    rrect(ctx, 140, 195, 744, 616, 255);
    ctx.clip();
    ctx.fillStyle = "rgba(235, 195, 255, 0.25)";
    ctx.beginPath();
    ctx.ellipse(380, 285, 195, 65, -0.18, 0, Math.PI * 2);
    ctx.fill();

    // Subtle Infinity War cheek scars
    ctx.strokeStyle = "rgba(72, 30, 96, 0.45)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(742, 465);
    ctx.lineTo(835, 535);
    ctx.moveTo(732, 515);
    ctx.lineTo(820, 578);
    ctx.stroke();
    ctx.restore();

    rrect(ctx, 140, 195, 744, 616, 255);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Heavy Titan forehead crease lines
    ctx.strokeStyle = "#482160";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(350, 355);
    ctx.quadraticCurveTo(512, 376, 674, 355);
    ctx.moveTo(395, 398);
    ctx.quadraticCurveTo(512, 412, 629, 398);
    ctx.stroke();

    // Iconic 4 vertical chin grooves
    ctx.strokeStyle = "#311644";
    ctx.lineWidth = 14;
    [452, 492, 532, 572].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 696);
      ctx.lineTo(x, 788);
      ctx.stroke();
    });

    if (expr === "shocked") {
      drawShockEyes(ctx, 396, 628, 505, 60);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(328, 420);
      ctx.quadraticCurveTo(396, 386, 452, 420);
      ctx.moveTo(572, 420);
      ctx.quadraticCurveTo(628, 386, 696, 420);
      ctx.stroke();
      ctx.fillStyle = "#260f35";
      ctx.beginPath();
      ctx.ellipse(512, 632, 58, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 20;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else if (expr === "defeated") {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 24;
      // X-eyes or shut eyes
      ctx.beginPath();
      ctx.moveTo(366, 488);
      ctx.lineTo(436, 546);
      ctx.moveTo(436, 488);
      ctx.lineTo(366, 546);
      ctx.moveTo(588, 488);
      ctx.lineTo(658, 546);
      ctx.moveTo(658, 488);
      ctx.lineTo(588, 546);
      ctx.moveTo(448, 632);
      ctx.quadraticCurveTo(512, 614, 576, 638);
      ctx.stroke();
    } else if (expr === "blink") {
      drawBlinkEyes(ctx, 404, 620, 524);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(444, 632);
      ctx.quadraticCurveTo(512, 610, 584, 634);
      ctx.stroke();
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(334, 468);
      ctx.lineTo(460, 498);
      ctx.moveTo(690, 468);
      ctx.lineTo(564, 498);
      ctx.stroke();
      drawDotEyes(ctx, 406, 618, 528);
      // Slight smug smirk
      ctx.strokeStyle = INK;
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(442, 630);
      ctx.quadraticCurveTo(516, 650, 586, 616);
      ctx.stroke();
    }
    return c;
  });
}

export function getThanosBodyTex(): THREE.CanvasTexture {
  return toTex("v2-thanos-iw-body", () => {
    const [c, ctx] = makeCanvas(1024);

    // Broad muscular capsule torso — Sleeveless Infinity War dark indigo & gold-trimmed vest
    rrect(ctx, 214, 90, 596, 640, 210);
    ctx.fillStyle = "#262244";
    ctx.fill();

    ctx.save();
    rrect(ctx, 214, 90, 596, 640, 210);
    ctx.clip();

    // Exposed muscular purple shoulders/delts (signature Infinity War Wakanda sleeveless look!)
    ctx.fillStyle = "#8a50a8";
    ctx.beginPath();
    ctx.ellipse(240, 215, 118, 145, 0.25, 0, Math.PI * 2);
    ctx.ellipse(784, 215, 118, 145, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 18;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Gold vertical tactical trim straps down vest
    ctx.fillStyle = "#d9ad38";
    ctx.fillRect(344, 90, 48, 430);
    ctx.fillRect(632, 90, 48, 430);
    ctx.lineWidth = 14;
    ctx.strokeRect(344, 90, 48, 430);
    ctx.strokeRect(632, 90, 48, 430);

    // Subtle chest rib plating
    ctx.strokeStyle = "#484273";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(395, 250);
    ctx.lineTo(630, 250);
    ctx.moveTo(395, 365);
    ctx.lineTo(630, 365);
    ctx.stroke();

    // Heavy gold-and-brown waist sash belt
    ctx.fillStyle = "#4d3528";
    ctx.fillRect(200, 520, 624, 96);
    ctx.lineWidth = 16;
    ctx.strokeStyle = INK;
    ctx.strokeRect(200, 520, 624, 96);
    rrect(ctx, 444, 528, 136, 80, 14);
    ctx.fillStyle = "#e5be48";
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    rrect(ctx, 214, 90, 596, 640, 210);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Sturdy dark legs + armored boots
    ctx.strokeStyle = INK;
    ctx.lineWidth = 46;
    ctx.beginPath();
    ctx.moveTo(392, 728);
    ctx.lineTo(378, 940);
    ctx.lineTo(304, 950);
    ctx.moveTo(632, 728);
    ctx.lineTo(646, 940);
    ctx.lineTo(720, 950);
    ctx.stroke();
    return c;
  });
}

// Crisp gold Infinity Gauntlet (NO emissive blowout — separate 3D glowing stone orbs sit on top!)
export function getGauntletMetalTex(): THREE.CanvasTexture {
  return toTex("v2-gauntlet-metal", () => {
    const [c, ctx] = makeCanvas(1024);
    const gold = ctx.createLinearGradient(140, 260, 880, 760);
    gold.addColorStop(0.0, "#f2ce64");
    gold.addColorStop(0.5, "#c99b2a");
    gold.addColorStop(1.0, "#855e12");

    // 4 Fingers
    [
      [585, 290, 265, 86],
      [615, 392, 290, 88],
      [602, 496, 272, 86],
      [556, 598, 224, 80],
    ].forEach(([x, y, w, h]) => {
      rrect(ctx, x, y, w, h, 38);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.lineWidth = 22;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.48, y + 8);
      ctx.lineTo(x + w * 0.48, y + h - 8);
      ctx.stroke();
    });

    // Main palm & ribbed cuff
    rrect(ctx, 132, 294, 526, 404, 84);
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(248, 296);
    ctx.lineTo(248, 696);
    ctx.moveTo(314, 296);
    ctx.lineTo(314, 696);
    ctx.stroke();

    // Thumb
    ctx.save();
    ctx.translate(456, 680);
    ctx.rotate(0.42);
    rrect(ctx, -30, -45, 250, 96, 44);
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.lineWidth = 24;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    // Dark engraved bezels for the 6 stones (stones themselves glow as 3D gems!)
    [
      [584, 344, 34],
      [592, 442, 34],
      [582, 540, 34],
      [554, 634, 32],
      [518, 720, 32],
      [446, 496, 56],
    ].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.15, r * 0.92, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#5c410d";
      ctx.fill();
      ctx.lineWidth = 14;
      ctx.strokeStyle = INK;
      ctx.stroke();
    });
    return c;
  });
}

// =========================================================================
// 3. IRON MAN (MARK 50) & UNMASKED TONY STARK
// =========================================================================
export function getIronManHelmetTex(): THREE.CanvasTexture {
  return toTex("v2-ironman-helmet", () => {
    const [c, ctx] = makeCanvas(1024);

    // Candy-red rounded helmet capsule
    rrect(ctx, 206, 210, 612, 575, 225);
    const red = ctx.createLinearGradient(210, 210, 810, 770);
    red.addColorStop(0.0, "#e2262e");
    red.addColorStop(0.55, "#b3161e");
    red.addColorStop(1.0, "#750d13");
    ctx.fillStyle = red;
    ctx.fill();

    // Iconic angular gold Iron Man faceplate
    ctx.beginPath();
    ctx.moveTo(318, 258);
    ctx.lineTo(444, 258);
    ctx.lineTo(468, 340);
    ctx.lineTo(556, 340);
    ctx.lineTo(580, 258);
    ctx.lineTo(706, 258);
    ctx.lineTo(758, 488);
    ctx.lineTo(700, 686);
    ctx.lineTo(626, 756);
    ctx.lineTo(398, 756);
    ctx.lineTo(324, 686);
    ctx.lineTo(266, 488);
    ctx.closePath();
    const gold = ctx.createLinearGradient(280, 260, 740, 740);
    gold.addColorStop(0.0, "#fae078");
    gold.addColorStop(0.55, "#dfb43b");
    gold.addColorStop(1.0, "#a67d1e");
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.lineWidth = 22;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Crisp outer helmet outline
    rrect(ctx, 206, 210, 612, 575, 225);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Glowing cyan angular Iron Man eye slits
    ctx.save();
    ctx.shadowColor = "#5cf2ff";
    ctx.shadowBlur = 32;
    ctx.fillStyle = "#e6fdff";
    ctx.beginPath();
    ctx.moveTo(334, 466);
    ctx.lineTo(466, 488);
    ctx.lineTo(454, 526);
    ctx.lineTo(346, 512);
    ctx.closePath();
    ctx.moveTo(690, 466);
    ctx.lineTo(558, 488);
    ctx.lineTo(570, 526);
    ctx.lineTo(678, 512);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = 14;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Iconic chin jaw slit
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(418, 668);
    ctx.lineTo(606, 668);
    ctx.moveTo(398, 668);
    ctx.lineTo(372, 706);
    ctx.moveTo(626, 668);
    ctx.lineTo(652, 706);
    ctx.stroke();
    return c;
  });
}

export type TonyExpr = "happy" | "shocked" | "determined" | "blink";

export function getTonyHeadTex(expr: TonyExpr): THREE.CanvasTexture {
  return toTex(`v2-tony-head-${expr}`, () => {
    const [c, ctx] = makeCanvas(1024);

    rrect(ctx, 206, 232, 612, 540, 208);
    const skin = ctx.createLinearGradient(210, 240, 810, 760);
    skin.addColorStop(0, "#f5d7ba");
    skin.addColorStop(0.65, "#e6bb96");
    skin.addColorStop(1, "#c5946d");
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Swept dark brown Tony Stark hair
    ctx.beginPath();
    ctx.moveTo(180, 492);
    ctx.quadraticCurveTo(175, 195, 512, 168);
    ctx.quadraticCurveTo(845, 190, 844, 492);
    ctx.quadraticCurveTo(790, 396, 718, 344);
    ctx.quadraticCurveTo(568, 304, 405, 355);
    ctx.quadraticCurveTo(285, 395, 180, 492);
    ctx.closePath();
    ctx.fillStyle = "#332219";
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Signature Tony Stark anchor goatee + thin mustache
    ctx.strokeStyle = "#261811";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(432, 618);
    ctx.quadraticCurveTo(512, 594, 592, 618);
    ctx.stroke();
    // Chin beard patch
    ctx.fillStyle = "#261811";
    ctx.beginPath();
    ctx.moveTo(458, 706);
    ctx.lineTo(566, 706);
    ctx.quadraticCurveTo(548, 762, 512, 764);
    ctx.quadraticCurveTo(476, 762, 458, 706);
    ctx.closePath();
    ctx.fill();

    // Eyes & brows
    if (expr === "shocked") {
      drawShockEyes(ctx, 418, 606, 512, 50);
      ctx.strokeStyle = "#261811";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(364, 432);
      ctx.quadraticCurveTo(418, 402, 470, 432);
      ctx.moveTo(554, 432);
      ctx.quadraticCurveTo(606, 402, 660, 432);
      ctx.stroke();
      ctx.fillStyle = "#2b161a";
      ctx.beginPath();
      ctx.ellipse(512, 660, 38, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === "blink") {
      drawBlinkEyes(ctx, 418, 606, 518);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(466, 654);
      ctx.quadraticCurveTo(512, 682, 558, 654);
      ctx.stroke();
    } else {
      drawDotEyes(ctx, 418, 606, 516);
      ctx.strokeStyle = "#261811";
      ctx.lineWidth = 20;
      ctx.beginPath();
      if (expr === "happy") {
        ctx.moveTo(372, 464);
        ctx.quadraticCurveTo(418, 444, 464, 464);
        ctx.moveTo(560, 464);
        ctx.quadraticCurveTo(606, 444, 652, 464);
      } else {
        ctx.moveTo(372, 458);
        ctx.lineTo(464, 478);
        ctx.moveTo(652, 458);
        ctx.lineTo(560, 478);
      }
      ctx.stroke();
      // Smile or firm mouth
      ctx.strokeStyle = INK;
      ctx.lineWidth = 18;
      ctx.beginPath();
      if (expr === "happy") {
        ctx.moveTo(456, 652);
        ctx.quadraticCurveTo(512, 698, 568, 652);
      } else {
        ctx.moveTo(466, 658);
        ctx.lineTo(558, 658);
      }
      ctx.stroke();
    }
    return c;
  });
}

export function getIronManBodyTex(): THREE.CanvasTexture {
  return toTex("v2-ironman-body", () => {
    const [c, ctx] = makeCanvas(1024);
    rrect(ctx, 278, 128, 468, 595, 185);
    const red = ctx.createLinearGradient(280, 140, 740, 700);
    red.addColorStop(0, "#d9222a");
    red.addColorStop(0.6, "#a6141b");
    red.addColorStop(1, "#6e0c11");
    ctx.fillStyle = red;
    ctx.fill();

    ctx.save();
    rrect(ctx, 278, 128, 468, 595, 185);
    ctx.clip();
    // Gold shoulder & rib accent plates
    ctx.fillStyle = "#e6bd44";
    ctx.fillRect(265, 120, 118, 155);
    ctx.fillRect(641, 120, 118, 155);
    ctx.fillRect(364, 462, 296, 138);
    ctx.lineWidth = 16;
    ctx.strokeStyle = INK;
    ctx.strokeRect(265, 120, 118, 155);
    ctx.strokeRect(641, 120, 118, 155);
    ctx.strokeRect(364, 462, 296, 138);
    ctx.restore();

    rrect(ctx, 278, 128, 468, 595, 185);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Mark 50 triangular cyan Arc Reactor bezel (glowing 3D core layered on top!)
    ctx.beginPath();
    ctx.moveTo(432, 278);
    ctx.lineTo(592, 278);
    ctx.lineTo(512, 412);
    ctx.closePath();
    ctx.fillStyle = "#c8fbff";
    ctx.fill();
    ctx.lineWidth = 18;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Red/gold armored legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.moveTo(418, 720);
    ctx.lineTo(404, 946);
    ctx.lineTo(334, 956);
    ctx.moveTo(606, 720);
    ctx.lineTo(620, 946);
    ctx.lineTo(690, 956);
    ctx.stroke();
    return c;
  });
}

// =========================================================================
// 4. SPIDER-MAN (IRON SPIDER) — Iconic web mask, expressive white lenses,
//    giant gold chest spider emblem & 4 gold mechanical Iron Spider legs
// =========================================================================
export function getSpiderManHeadTex(happy = true): THREE.CanvasTexture {
  return toTex(`v2-spidey-head-${happy ? "happy" : "wide"}`, () => {
    const [c, ctx] = makeCanvas(1024);
    rrect(ctx, 212, 224, 600, 540, 220);
    const red = ctx.createLinearGradient(220, 225, 800, 755);
    red.addColorStop(0, "#e8262e");
    red.addColorStop(0.65, "#bd161e");
    red.addColorStop(1, "#850e14");
    ctx.fillStyle = red;
    ctx.fill();

    // Crisp spider-web pattern inside mask
    ctx.save();
    rrect(ctx, 212, 224, 600, 540, 220);
    ctx.clip();
    ctx.strokeStyle = "rgba(18, 18, 24, 0.72)";
    ctx.lineWidth = 8;
    const cx = 512;
    const cy = 530;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440);
      ctx.stroke();
    }
    [95, 175, 255, 335].forEach((rad) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    rrect(ctx, 212, 224, 600, 540, 220);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Iconic giant expressive white lenses with thick black rims
    const drawLens = (side: -1 | 1) => {
      ctx.save();
      ctx.translate(512, 510);
      ctx.scale(side, 1);
      ctx.beginPath();
      if (happy) {
        // Happy squinting smiling Spidey lenses
        ctx.moveTo(42, 26);
        ctx.quadraticCurveTo(132, -88, 224, -46);
        ctx.quadraticCurveTo(188, 48, 42, 26);
      } else {
        ctx.moveTo(36, 48);
        ctx.quadraticCurveTo(122, -112, 232, -56);
        ctx.quadraticCurveTo(212, 86, 36, 48);
      }
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 28;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    };
    drawLens(-1);
    drawLens(1);
    return c;
  });
}

export function getSpiderManBodyTex(): THREE.CanvasTexture {
  return toTex("v2-spidey-body", () => {
    const [c, ctx] = makeCanvas(1024);

    // 4 Articulated Gold Mechanical Iron Spider Legs fanned behind back!
    ctx.strokeStyle = INK;
    ctx.lineWidth = 54;
    const drawGoldLeg = (side: -1 | 1, yOff: number, reachX: number, tipY: number) => {
      const sx = 512 + side * 140;
      const mx = 512 + side * (290 + reachX * 0.4);
      const my = 240 + yOff - 140;
      const ex = 512 + side * reachX;
      const ey = tipY;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 50;
      ctx.beginPath();
      ctx.moveTo(sx, 280 + yOff);
      ctx.lineTo(mx, my);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = "#f0c648";
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(sx, 280 + yOff);
      ctx.lineTo(mx, my);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    };
    drawGoldLeg(-1, -40, 468, 70);
    drawGoldLeg(1, -40, 468, 70);
    drawGoldLeg(-1, 65, 482, 285);
    drawGoldLeg(1, 65, 482, 285);

    // Red & Navy Iron Spider Torso
    rrect(ctx, 294, 152, 436, 560, 175);
    ctx.fillStyle = "#182b5c";
    ctx.fill();

    ctx.save();
    rrect(ctx, 294, 152, 436, 560, 175);
    ctx.clip();
    // Red chest V-zone
    ctx.fillStyle = "#d9222a";
    ctx.beginPath();
    ctx.moveTo(280, 150);
    ctx.lineTo(744, 150);
    ctx.lineTo(660, 485);
    ctx.lineTo(512, 610);
    ctx.lineTo(364, 485);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 18;
    ctx.strokeStyle = "#f0c648";
    ctx.stroke();
    ctx.restore();

    rrect(ctx, 294, 152, 436, 560, 175);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Giant Metallic Gold Spider Emblem on chest
    ctx.fillStyle = "#f5d056";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(512, 365, 42, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(512, 292, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Gold spider legs
    ctx.strokeStyle = "#f5d056";
    ctx.lineWidth = 16;
    [-1, 1].forEach((side) => {
      [
        [318, 220],
        [346, 275],
        [385, 435],
        [412, 495],
      ].forEach(([y0, y1]) => {
        ctx.beginPath();
        ctx.moveTo(512 + side * 36, y0);
        ctx.lineTo(512 + side * 126, (y0 + y1) / 2);
        ctx.lineTo(512 + side * 168, y1);
        ctx.stroke();
      });
    });

    // Stick legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(426, 712);
    ctx.lineTo(410, 946);
    ctx.lineTo(348, 956);
    ctx.moveTo(598, 712);
    ctx.lineTo(614, 946);
    ctx.lineTo(676, 956);
    ctx.stroke();
    return c;
  });
}

// =========================================================================
// 5. DOCTOR STRANGE — Tall crimson Cloak collar, silver temple hair streaks,
//    goatee, teal/navy layered robes & glowing green Eye of Agamotto
// =========================================================================
export type StrangeExpr = "calm" | "trance" | "intense" | "blink";

export function getStrangeHeadTex(expr: StrangeExpr): THREE.CanvasTexture {
  return toTex(`v2-strange-head-${expr}`, () => {
    const [c, ctx] = makeCanvas(1024);

    // Tall pointed Crimson Cloak of Levitation Collar behind head (INSTANTLY RECOGNIZABLE!)
    ctx.beginPath();
    ctx.moveTo(118, 865);
    ctx.lineTo(74, 295);
    ctx.quadraticCurveTo(185, 365, 250, 480);
    ctx.lineTo(774, 480);
    ctx.quadraticCurveTo(839, 365, 950, 295);
    ctx.lineTo(906, 865);
    ctx.closePath();
    const cloak = ctx.createLinearGradient(100, 300, 920, 860);
    cloak.addColorStop(0, "#d4262e");
    cloak.addColorStop(0.55, "#9c161e");
    cloak.addColorStop(1, "#630b11");
    ctx.fillStyle = cloak;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // Gold cloak collar trim
    ctx.strokeStyle = "#f0c850";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(106, 345);
    ctx.lineTo(146, 835);
    ctx.moveTo(918, 345);
    ctx.lineTo(878, 835);
    ctx.stroke();

    // Rounded head capsule
    rrect(ctx, 212, 224, 600, 540, 206);
    const skin = ctx.createLinearGradient(220, 230, 800, 755);
    skin.addColorStop(0, "#f5d8be");
    skin.addColorStop(0.65, "#e6bd9a");
    skin.addColorStop(1, "#c49672");
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Swept dark hair + Iconic SILVER/WHITE TEMPLE STREAKS
    ctx.beginPath();
    ctx.moveTo(186, 515);
    ctx.quadraticCurveTo(176, 195, 512, 162);
    ctx.quadraticCurveTo(848, 195, 838, 515);
    ctx.quadraticCurveTo(790, 415, 738, 355);
    ctx.quadraticCurveTo(610, 298, 512, 342);
    ctx.quadraticCurveTo(414, 298, 286, 355);
    ctx.quadraticCurveTo(234, 415, 186, 515);
    ctx.closePath();
    ctx.fillStyle = "#1f1d24";
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Unmistakable white/silver temple streaks on both sides
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(192, 488);
    ctx.quadraticCurveTo(208, 385, 258, 356);
    ctx.lineTo(278, 396);
    ctx.quadraticCurveTo(240, 428, 224, 496);
    ctx.closePath();
    ctx.moveTo(832, 488);
    ctx.quadraticCurveTo(816, 385, 766, 356);
    ctx.lineTo(746, 396);
    ctx.quadraticCurveTo(784, 428, 800, 496);
    ctx.closePath();
    ctx.fill();

    // Signature pointed Sorcerer goatee + narrow mustache
    ctx.strokeStyle = "#1f1d24";
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(432, 622);
    ctx.quadraticCurveTo(512, 594, 592, 622);
    ctx.stroke();
    ctx.fillStyle = "#1f1d24";
    ctx.beginPath();
    ctx.moveTo(462, 694);
    ctx.lineTo(562, 694);
    ctx.lineTo(512, 774);
    ctx.closePath();
    ctx.fill();

    // Eyes & expressions
    if (expr === "trance" || expr === "blink") {
      drawBlinkEyes(ctx, 418, 606, 518);
      ctx.strokeStyle = "#1f1d24";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(366, 466);
      ctx.lineTo(462, 484);
      ctx.moveTo(658, 466);
      ctx.lineTo(562, 484);
      ctx.stroke();
    } else {
      drawDotEyes(ctx, 418, 606, 514);
      ctx.strokeStyle = "#1f1d24";
      ctx.lineWidth = 20;
      ctx.beginPath();
      if (expr === "intense") {
        ctx.moveTo(364, 452);
        ctx.lineTo(468, 488);
        ctx.moveTo(660, 452);
        ctx.lineTo(556, 488);
      } else {
        ctx.moveTo(368, 468);
        ctx.lineTo(464, 474);
        ctx.moveTo(656, 468);
        ctx.lineTo(560, 474);
      }
      ctx.stroke();
    }

    // Calm solemn mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(468, 654);
    ctx.lineTo(556, 654);
    ctx.stroke();
    return c;
  });
}

export function getStrangeBodyTex(): THREE.CanvasTexture {
  return toTex("v2-strange-body", () => {
    const [c, ctx] = makeCanvas(1024);

    // Wide crimson Cloak of Levitation cape flowing behind
    ctx.beginPath();
    ctx.moveTo(255, 130);
    ctx.lineTo(769, 130);
    ctx.lineTo(862, 820);
    ctx.quadraticCurveTo(512, 885, 162, 820);
    ctx.closePath();
    const cloak = ctx.createLinearGradient(180, 140, 840, 830);
    cloak.addColorStop(0, "#c8222a");
    cloak.addColorStop(0.6, "#8e141c");
    cloak.addColorStop(1, "#5c0c12");
    ctx.fillStyle = cloak;
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Layered deep-teal Sorcerer Supreme tunic
    rrect(ctx, 286, 136, 452, 588, 178);
    const robe = ctx.createLinearGradient(290, 140, 730, 710);
    robe.addColorStop(0, "#1d4e6b");
    robe.addColorStop(0.6, "#14374f");
    robe.addColorStop(1, "#0d2436");
    ctx.fillStyle = robe;
    ctx.fill();

    ctx.save();
    rrect(ctx, 286, 136, 452, 588, 178);
    ctx.clip();
    // Diagonal crossed robe folds + brown/gold Kamar-Taj waist sash
    ctx.strokeStyle = "#0b1a26";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(310, 145);
    ctx.lineTo(665, 560);
    ctx.moveTo(715, 145);
    ctx.lineTo(440, 440);
    ctx.stroke();

    ctx.fillStyle = "#5c3b22";
    ctx.fillRect(280, 526, 464, 92);
    ctx.strokeRect(280, 526, 464, 92);
    // Gold sash clasp
    ctx.fillStyle = "#eab942";
    ctx.fillRect(466, 536, 92, 72);
    ctx.strokeRect(466, 536, 92, 72);
    ctx.restore();

    rrect(ctx, 286, 136, 452, 588, 178);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Gold Cloak shoulder clasps + Eye of Agamotto medallion on chest
    [356, 668].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, 198, 28, 0, Math.PI * 2);
      ctx.fillStyle = "#f2c84e";
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = INK;
      ctx.stroke();
    });
    // Eye of Agamotto bezel
    ctx.beginPath();
    ctx.ellipse(512, 315, 64, 42, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#e6b83e";
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(512, 315, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#4ade80";
    ctx.fill();
    ctx.stroke();

    // Legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(426, 722);
    ctx.lineTo(414, 946);
    ctx.lineTo(346, 956);
    ctx.moveTo(598, 722);
    ctx.lineTo(610, 946);
    ctx.lineTo(678, 956);
    ctx.stroke();
    return c;
  });
}

// =========================================================================
// 6. CAPTAIN AMERICA (INFINITY WAR NOMAD — REBUILT MULTI-PART!)
// =========================================================================
export function getCapHeadTex(expr: "relieved" | "shocked"): THREE.CanvasTexture {
  return toTex(`v2-cap-head-${expr}`, () => {
    const [c, ctx] = makeCanvas(1024);
    rrect(ctx, 206, 232, 612, 540, 208);
    const skin = ctx.createLinearGradient(210, 240, 810, 760);
    skin.addColorStop(0, "#f7dcbf");
    skin.addColorStop(0.65, "#ecc29c");
    skin.addColorStop(1, "#cd9b74");
    ctx.fillStyle = skin;
    ctx.fill();

    // Full Infinity War Nomad beard inside clip
    ctx.save();
    rrect(ctx, 206, 232, 612, 540, 208);
    ctx.clip();
    ctx.fillStyle = "#6b4428";
    ctx.beginPath();
    ctx.ellipse(512, 742, 310, 178, 0, 0, Math.PI * 2);
    ctx.fill();
    // Skin cutout around mouth
    ctx.fillStyle = "#ecc29c";
    ctx.beginPath();
    ctx.ellipse(512, 650, 74, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    rrect(ctx, 206, 232, 612, 540, 208);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Thick swept brown Infinity War hair
    ctx.beginPath();
    ctx.moveTo(182, 512);
    ctx.quadraticCurveTo(175, 192, 514, 166);
    ctx.quadraticCurveTo(846, 190, 842, 505);
    ctx.quadraticCurveTo(750, 355, 516, 348);
    ctx.quadraticCurveTo(320, 355, 182, 512);
    ctx.closePath();
    ctx.fillStyle = "#6c4527";
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (expr === "shocked") {
      drawShockEyes(ctx, 418, 606, 516, 50);
      ctx.fillStyle = "#2b161a";
      ctx.beginPath();
      ctx.ellipse(512, 656, 36, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 18;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else {
      drawDotEyes(ctx, 418, 606, 518);
      ctx.strokeStyle = "#4d2f1a";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(372, 466);
      ctx.lineTo(464, 460);
      ctx.moveTo(652, 466);
      ctx.lineTo(560, 460);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(462, 652);
      ctx.quadraticCurveTo(512, 684, 562, 652);
      ctx.stroke();
    }
    return c;
  });
}

export function getCapBodyTex(): THREE.CanvasTexture {
  return toTex("v2-cap-body", () => {
    const [c, ctx] = makeCanvas(1024);
    rrect(ctx, 278, 128, 468, 595, 185);
    ctx.fillStyle = "#1c2f4f";
    ctx.fill();

    ctx.save();
    rrect(ctx, 278, 128, 468, 595, 185);
    ctx.clip();
    // Weathered Nomad stripes & brown tactical chest harness
    ctx.fillStyle = "#9c242d";
    ctx.fillRect(364, 495, 58, 150);
    ctx.fillRect(602, 495, 58, 150);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(454, 495, 116, 150);
    // Brown shoulder harness straps
    ctx.fillStyle = "#5c3b22";
    ctx.fillRect(344, 125, 44, 420);
    ctx.fillRect(636, 125, 44, 420);
    ctx.fillRect(270, 565, 484, 72);
    ctx.lineWidth = 14;
    ctx.strokeStyle = INK;
    ctx.strokeRect(270, 565, 484, 72);
    ctx.restore();

    rrect(ctx, 278, 128, 468, 595, 185);
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Iconic weathered Star emblem on chest
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * 4 * Math.PI) / 5;
      const px = 512 + Math.cos(a) * 76;
      const py = 338 + Math.sin(a) * 76;
      k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#94a3b8";
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(418, 720);
    ctx.lineTo(404, 946);
    ctx.lineTo(334, 956);
    ctx.moveTo(606, 720);
    ctx.lineTo(620, 946);
    ctx.lineTo(690, 956);
    ctx.stroke();
    return c;
  });
}

// =========================================================================
// 7. BLACK PANTHER (REBUILT MULTI-PART — Sharp cat ears, silver claw necklace)
// =========================================================================
export function getPantherHeadTex(): THREE.CanvasTexture {
  return toTex("v2-panther-head", () => {
    const [c, ctx] = makeCanvas(1024);
    // Sharp Vibranium cat ears
    ctx.beginPath();
    ctx.moveTo(246, 360);
    ctx.lineTo(268, 128);
    ctx.lineTo(415, 250);
    ctx.lineTo(609, 250);
    ctx.lineTo(756, 128);
    ctx.lineTo(778, 360);
    ctx.closePath();
    ctx.fillStyle = "#181a26";
    ctx.fill();
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    rrect(ctx, 214, 232, 596, 536, 212);
    const suit = ctx.createLinearGradient(220, 240, 800, 760);
    suit.addColorStop(0, "#2b2f44");
    suit.addColorStop(0.6, "#1a1d2b");
    suit.addColorStop(1, "#0f111a");
    ctx.fillStyle = suit;
    ctx.fill();
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Silver Vibranium brow/cheek trim lines
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(310, 412);
    ctx.lineTo(512, 466);
    ctx.lineTo(714, 412);
    ctx.moveTo(335, 620);
    ctx.lineTo(512, 668);
    ctx.lineTo(689, 620);
    ctx.stroke();

    // Sharp glowing white Vibranium eye slits
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(336, 488);
    ctx.lineTo(466, 518);
    ctx.lineTo(366, 540);
    ctx.closePath();
    ctx.moveTo(688, 488);
    ctx.lineTo(558, 518);
    ctx.lineTo(658, 540);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke();
    return c;
  });
}

export function getPantherBodyTex(): THREE.CanvasTexture {
  return toTex("v2-panther-body", () => {
    const [c, ctx] = makeCanvas(1024);
    rrect(ctx, 286, 136, 452, 588, 178);
    const suit = ctx.createLinearGradient(290, 140, 730, 710);
    suit.addColorStop(0, "#262a3d");
    suit.addColorStop(1, "#11131d");
    ctx.fillStyle = suit;
    ctx.fill();
    ctx.lineWidth = 28;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Iconic Triangular Silver Panther Claw Necklace!
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    for (let i = -3; i <= 3; i++) {
      const a = Math.PI / 2 + i * 0.24;
      const bx = 512 + Math.cos(a) * 145;
      const by = 148 + Math.sin(a) * 105;
      const tx = 512 + Math.cos(a) * 208;
      const ty = 148 + Math.sin(a) * 168;
      ctx.beginPath();
      ctx.moveTo(bx - 16, by);
      ctx.lineTo(bx + 16, by);
      ctx.lineTo(tx, ty);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Glowing purple kinetic suit seams
    ctx.strokeStyle = "#a855f7";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(354, 415);
    ctx.lineTo(512, 485);
    ctx.lineTo(670, 415);
    ctx.moveTo(378, 535);
    ctx.lineTo(512, 588);
    ctx.lineTo(646, 535);
    ctx.stroke();

    // Legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(426, 722);
    ctx.lineTo(414, 946);
    ctx.lineTo(346, 956);
    ctx.moveTo(598, 722);
    ctx.lineTo(610, 946);
    ctx.lineTo(678, 956);
    ctx.stroke();
    return c;
  });
}
