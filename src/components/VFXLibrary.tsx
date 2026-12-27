import React, { useMemo } from "react";
import * as THREE from "three";

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// TIGHT Blade-Hugging Stormbreaker Lightning (compact crisp arcs — NEVER giant white sticks!)
export const TightLightningArcs: React.FC<{
  origin: [number, number, number];
  t: number;
  radius?: number;
  intensity?: number;
}> = ({ origin, t, radius = 0.58, intensity = 1 }) => {
  const step = Math.floor(t * 24);
  const segs = useMemo(() => {
    if (intensity <= 0.05) return [];
    const list: Array<{ pos: [number, number, number]; rotZ: number; len: number; w: number }> = [];
    const count = 5;
    for (let b = 0; b < count; b++) {
      const a0 = (b / count) * Math.PI * 2 + seeded(step * 19 + b) * 0.8;
      let cx = Math.cos(a0) * 0.12;
      let cy = Math.sin(a0) * 0.12;
      for (let s = 0; s < 3; s++) {
        const len = (0.14 + seeded(step * 29 + b * 7 + s) * 0.16) * radius;
        const a = a0 + (seeded(step * 11 + b * 5 + s) - 0.5) * 1.3;
        const nx = cx + Math.cos(a) * len;
        const ny = cy + Math.sin(a) * len;
        list.push({
          pos: [(cx + nx) / 2, (cy + ny) / 2, 0.04],
          rotZ: a,
          len,
          w: s === 0 ? 0.022 : 0.014,
        });
        cx = nx;
        cy = ny;
      }
    }
    return list;
  }, [step, radius, intensity]);

  if (intensity <= 0.05) return null;
  return (
    <group position={origin}>
      {segs.map((s, i) => (
        <mesh key={i} position={s.pos} rotation={[0, 0, s.rotZ]}>
          <boxGeometry args={[s.len, s.w, 0.015]} />
          <meshStandardMaterial
            color="#e0fcff"
            emissive="#47eaff"
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};

// 6-Stone Rainbow Infinity Beam (Shot 3: Thanos blasts Stormbreaker in midair!)
export const InfinityRainbowBeam: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  length: number;
  t: number;
}> = ({ position, rotation = [0, 0, 0], length, t }) => {
  const colors = ["#d946ef", "#38bdf8", "#f43f5e", "#fb923c", "#4ade80", "#fde047"];
  return (
    <group position={position} rotation={rotation}>
      {colors.map((col, i) => {
        const off = (i - 2.5) * 0.075 + Math.sin(t * 28 + i) * 0.018;
        return (
          <mesh key={i} position={[0, off, i * 0.008]}>
            <boxGeometry args={[length, 0.075, 0.06]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.3} toneMapped={false} />
          </mesh>
        );
      })}
      {/* White hot core */}
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[length, 0.09, 0.06]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
    </group>
  );
};

// Glowing Eldritch Geometric Mandala Ring (Doctor Strange — orange OR emerald green!)
export const EldritchMandala: React.FC<{
  position: [number, number, number];
  radius?: number;
  color?: string;
  t: number;
  speed?: number;
}> = ({ position, radius = 0.85, color = "#ff9824", t, speed = 1.4 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.strokeStyle = "#ffffff";
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;

    // Outer & inner concentric rune rings
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 256, 192, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 256, 118, 0, Math.PI * 2);
    ctx.stroke();

    // Overlapping mystical rotated squares (signature Doctor Strange mandala!)
    [0, Math.PI / 4].forEach((rot) => {
      ctx.save();
      ctx.translate(256, 256);
      ctx.rotate(rot);
      ctx.lineWidth = 7;
      ctx.strokeRect(-134, -134, 268, 268);
      ctx.restore();
    });

    // 16 geometric tick glyphs between rings
    ctx.lineWidth = 5;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 195, 256 + Math.sin(a) * 195);
      ctx.lineTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222);
      ctx.stroke();
    }
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, [color]);

  return (
    <mesh position={position} rotation={[0, 0, t * speed]}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <meshStandardMaterial
        map={tex}
        color={color}
        emissive={color}
        emissiveIntensity={2.2}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
};

// Glowing Emerald Time Stone + Orbiting Green Spell Rings
export const FloatingTimeStone: React.FC<{
  position: [number, number, number];
  t: number;
  scale?: number;
}> = ({ position, t, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh rotation={[t * 1.4, t * 2.1, 0]}>
      <octahedronGeometry args={[0.16, 0]} />
      <meshStandardMaterial
        color="#dcfce7"
        emissive="#22c55e"
        emissiveIntensity={3.6}
        toneMapped={false}
      />
    </mesh>
    <EldritchMandala position={[0, 0, -0.02]} radius={0.42} color="#22c55e" t={t} speed={-2.2} />
  </group>
);

// Impact Shockwave + Leaves / Dirt / Spark Burst
export const ImpactBurst: React.FC<{
  origin: [number, number, number];
  elapsed: number;
  mode: "cyan" | "leaves";
}> = ({ origin, elapsed, mode }) => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        vx: (seeded(i * 4.3) - 0.5) * (mode === "cyan" ? 4.4 : 2.5),
        vy: (mode === "cyan" ? 1.6 : 1.2) + seeded(i * 7.1) * 2.6,
        vz: (seeded(i * 9.7) - 0.5) * 2.4,
        size: 0.055 + seeded(i * 3.7) * 0.08,
      })),
    [mode]
  );

  if (elapsed <= 0 || elapsed > 1.25) return null;
  const ringScale = 0.2 + elapsed * (mode === "cyan" ? 5.6 : 2.8);
  const ringOp = Math.max(0, 1 - elapsed / 0.36);

  return (
    <group position={origin}>
      {ringOp > 0.01 && (
        <mesh scale={[ringScale, ringScale, 1]} rotation={mode === "leaves" ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}>
          <ringGeometry args={[0.74, 0.94, 20]} />
          <meshStandardMaterial
            color={mode === "cyan" ? "#a5f8ff" : "#ffe28a"}
            emissive={mode === "cyan" ? "#47eaff" : "#ffbb33"}
            emissiveIntensity={2.2}
            transparent
            opacity={ringOp}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      )}
      {pieces.map((p, i) => {
        const y = Math.max(-origin[1] + 0.04, p.vy * elapsed - 4.8 * elapsed * elapsed);
        const sc = p.size * Math.max(0.01, 1 - elapsed / 1.25);
        return (
          <mesh key={i} position={[p.vx * elapsed, y, p.vz * elapsed]} rotation={[elapsed * 7 + i, elapsed * 5, i]} scale={sc}>
            <dodecahedronGeometry args={[1, 0]} />
            {mode === "cyan" && i % 2 === 0 ? (
              <meshStandardMaterial color="#c4faff" emissive="#4ceeff" emissiveIntensity={2.4} toneMapped={false} />
            ) : (
              <meshStandardMaterial color={i % 2 === 0 ? "#5a8c38" : "#6b4f34"} flatShading roughness={0.85} />
            )}
          </mesh>
        );
      })}
    </group>
  );
};
