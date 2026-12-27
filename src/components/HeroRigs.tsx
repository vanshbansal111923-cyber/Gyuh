import React, { useMemo } from "react";
import * as THREE from "three";
import { ExtrudedSlab, GroundShadow } from "./ExtrudedSlab";
import {
  getThorBodyTex,
  getThorHeadTex,
  getStormbreakerTex,
  getThanosBodyTex,
  getThanosHeadTex,
  getGauntletMetalTex,
  getIronManBodyTex,
  getIronManHelmetTex,
  getTonyHeadTex,
  getSpiderManBodyTex,
  getSpiderManHeadTex,
  getStrangeBodyTex,
  getStrangeHeadTex,
  getCapBodyTex,
  getCapHeadTex,
  getPantherBodyTex,
  getPantherHeadTex,
  getBentArmTex,
  ThorExpr,
  ThanosExpr,
  TonyExpr,
  StrangeExpr,
} from "../art/characterArt";

// Reusable Selective-Bloom 6 Infinity Stones Cluster (ONLY these tiny gems glow — gold stays crisp!)
const InfinityStoneGems: React.FC<{
  scale?: number;
  glowPower?: number;
  flipX?: boolean;
}> = ({ scale = 1, glowPower = 1.6, flipX = false }) => {
  const stones: Array<{ pos: [number, number]; r: number; col: string }> = [
    { pos: [0.072, 0.152], r: 0.026, col: "#d946ef" }, // Power
    { pos: [0.080, 0.056], r: 0.026, col: "#38bdf8" }, // Space
    { pos: [0.070, -0.040], r: 0.026, col: "#f43f5e" }, // Reality
    { pos: [0.042, -0.132], r: 0.024, col: "#fb923c" }, // Soul
    { pos: [0.008, -0.214], r: 0.024, col: "#4ade80" }, // Time
    { pos: [-0.064, 0.004], r: 0.042, col: "#fde047" }, // Mind (center)
  ];
  const sx = flipX ? -1 : 1;
  return (
    <group position={[0, 0, 0.032]} scale={[sx * scale, scale, scale]}>
      {stones.map((st, i) => (
        <mesh key={i} position={[st.pos[0], st.pos[1], 0]}>
          <octahedronGeometry args={[st.r, 0]} />
          <meshStandardMaterial
            color={st.col}
            emissive={st.col}
            emissiveIntensity={glowPower}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};

// ---------------- 1. THOR RIG ----------------
export const ThorRig: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  headTilt?: number;
  axeAngle: number;
  leftArmAngle?: number;
  expr: ThorExpr;
  showAxe?: boolean;
  showShadow?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  headTilt = 0,
  axeAngle,
  leftArmAngle = -0.58,
  expr,
  showAxe = true,
  showShadow = true,
}) => {
  const bodyTex = useMemo(() => getThorBodyTex(), []);
  const headTex = useMemo(() => getThorHeadTex(expr), [expr]);
  const armTex = useMemo(() => getBentArmTex("thor", "#262d42", "#f2d2b3", "#94a3b8"), []);
  const axeTex = useMemo(() => getStormbreakerTex(), []);

  return (
    <group position={position} rotation={rotation}>
      {showShadow && <GroundShadow radius={0.58} />}
      <ExtrudedSlab texture={bodyTex} width={1.42} height={1.52} depth={0.08} position={[0, 0.76, 0]} />

      {/* Natural bent-elbow left arm tucked cleanly near side (never T-pose!) */}
      <group position={[-0.36, 1.05, 0.06]} rotation={[0, 0, leftArmAngle]}>
        <ExtrudedSlab
          texture={armTex}
          width={0.56}
          height={0.56}
          depth={0.04}
          position={[-0.14, -0.14, 0]}
          scale={[-1, 1, 1]}
        />
      </group>

      {/* Head */}
      <group position={[0, 1.66, 0.05]} rotation={[0, 0, headTilt]}>
        <ExtrudedSlab texture={headTex} width={1.32} height={1.32} depth={0.09} edgeColor="#4a3a26" />
      </group>

      {/* Weapon Arm + Stormbreaker */}
      <group position={[0.34, 1.05, 0.12]} rotation={[0, 0, axeAngle]}>
        <ExtrudedSlab
          texture={armTex}
          width={0.58}
          height={0.58}
          depth={0.04}
          position={[0.16, -0.06, -0.02]}
        />
        {showAxe && (
          <ExtrudedSlab
            texture={axeTex}
            width={1.42}
            height={1.42}
            depth={0.055}
            edgeColor="#475569"
            position={[0.42, 0.36, 0.04]}
          />
        )}
      </group>
    </group>
  );
};

// ---------------- 2. THANOS RIG (INFINITY WAR WAKANDA) ----------------
export const ThanosRig: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  headTilt?: number;
  gauntletAngle: number;
  rightArmAngle?: number;
  showGauntlet?: boolean;
  stoneGlow?: number;
  expr: ThanosExpr;
  showShadow?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  headTilt = 0,
  gauntletAngle,
  rightArmAngle = -0.62,
  showGauntlet = true,
  stoneGlow = 1.9,
  expr,
  showShadow = true,
}) => {
  const bodyTex = useMemo(() => getThanosBodyTex(), []);
  const headTex = useMemo(() => getThanosHeadTex(expr), [expr]);
  const armTex = useMemo(() => getBentArmTex("thanos", "#8a50a8", "#8a50a8", "#d9ad38"), []);
  const gauntletTex = useMemo(() => getGauntletMetalTex(), []);

  return (
    <group position={position} rotation={rotation}>
      {showShadow && <GroundShadow radius={0.76} />}
      <ExtrudedSlab
        texture={bodyTex}
        width={1.78}
        height={1.88}
        depth={0.11}
        edgeColor="#3b2654"
        position={[0, 0.94, 0]}
      />

      {/* Muscular right arm */}
      <group position={[0.52, 1.28, 0.07]} rotation={[0, 0, rightArmAngle]}>
        <ExtrudedSlab texture={armTex} width={0.72} height={0.72} depth={0.055} position={[0.18, -0.14, 0]} />
      </group>

      {/* Bald purple ridged head */}
      <group position={[0, 2.08, 0.06]} rotation={[0, 0, headTilt]}>
        <ExtrudedSlab texture={headTex} width={1.68} height={1.68} depth={0.12} edgeColor="#4a2363" />
      </group>

      {/* Left arm + Crisp Infinity Gauntlet with selective-bloom stones */}
      {showGauntlet && (
        <group position={[-0.54, 1.28, 0.14]} rotation={[0, 0, gauntletAngle]}>
          <ExtrudedSlab
            texture={armTex}
            width={0.72}
            height={0.72}
            depth={0.055}
            position={[-0.18, -0.1, -0.02]}
            scale={[-1, 1, 1]}
          />
          <group position={[-0.48, -0.02, 0.04]}>
            <ExtrudedSlab
              texture={gauntletTex}
              width={0.84}
              height={0.84}
              depth={0.07}
              edgeColor="#6e4f11"
              scale={[-1, 1, 1]}
            />
            <InfinityStoneGems scale={0.84} glowPower={stoneGlow} flipX />
          </group>
        </group>
      )}
    </group>
  );
};

// ---------------- MACRO HERO GAUNTLET PROP ----------------
export const HeroGauntlet3D: React.FC<{
  position: [number, number, number];
  rotation: [number, number, number];
  stoneGlow: number;
}> = ({ position, rotation, stoneGlow }) => {
  const gauntletTex = useMemo(() => getGauntletMetalTex(), []);
  return (
    <group position={position} rotation={rotation}>
      <ExtrudedSlab
        texture={gauntletTex}
        width={1.26}
        height={1.26}
        depth={0.10}
        edgeColor="#6e4f11"
      />
      <InfinityStoneGems scale={1.26} glowPower={stoneGlow} />
    </group>
  );
};

// ---------------- 3. IRON MAN / TONY STARK RIG ----------------
export const IronManRig: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  masked: boolean;
  tonyExpr?: TonyExpr;
  leftArmAngle?: number;
  rightArmAngle?: number;
  headTilt?: number;
  showShadow?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  masked,
  tonyExpr = "happy",
  leftArmAngle = -0.55,
  rightArmAngle = -0.55,
  headTilt = 0,
  showShadow = true,
}) => {
  const bodyTex = useMemo(() => getIronManBodyTex(), []);
  const helmetTex = useMemo(() => getIronManHelmetTex(), []);
  const tonyTex = useMemo(() => getTonyHeadTex(tonyExpr), [tonyExpr]);
  const armTex = useMemo(() => getBentArmTex("ironman", "#c41b22", "#e6bd44", "#e6bd44"), []);

  return (
    <group position={position} rotation={rotation}>
      {showShadow && <GroundShadow radius={0.56} />}
      <ExtrudedSlab texture={bodyTex} width={1.38} height={1.48} depth={0.08} edgeColor="#590c11" position={[0, 0.74, 0]} />

      {/* Selective-Bloom glowing cyan triangular Mark 50 Arc Reactor */}
      <mesh position={[0, 0.99, 0.032]} rotation={[0, 0, Math.PI]}>
        <circleGeometry args={[0.105, 3]} />
        <meshStandardMaterial color="#b8fbff" emissive="#42e8ff" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>

      <group position={[-0.36, 1.02, 0.06]} rotation={[0, 0, leftArmAngle]}>
        <ExtrudedSlab texture={armTex} width={0.54} height={0.54} depth={0.04} position={[-0.14, -0.14, 0]} scale={[-1, 1, 1]} />
      </group>
      <group position={[0.36, 1.02, 0.08]} rotation={[0, 0, rightArmAngle]}>
        <ExtrudedSlab texture={armTex} width={0.54} height={0.54} depth={0.04} position={[0.14, -0.14, 0]} />
      </group>

      <group position={[0, 1.62, 0.05]} rotation={[0, 0, headTilt]}>
        <ExtrudedSlab
          texture={masked ? helmetTex : tonyTex}
          width={1.28}
          height={1.28}
          depth={0.09}
          edgeColor={masked ? "#6b0e14" : "#38251a"}
        />
      </group>
    </group>
  );
};

// ---------------- 4. SPIDER-MAN (IRON SPIDER) RIG ----------------
export const SpiderManRig: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  happy?: boolean;
  cheerPhase?: number;
}> = ({ position, rotation = [0, 0, 0], happy = true, cheerPhase = 0 }) => {
  const bodyTex = useMemo(() => getSpiderManBodyTex(), []);
  const headTex = useMemo(() => getSpiderManHeadTex(happy), [happy]);
  const armTex = useMemo(() => getBentArmTex("spidey", "#c91c24", "#d9222a", "#f0c648"), []);

  return (
    <group position={position} rotation={rotation}>
      <GroundShadow radius={0.52} />
      <ExtrudedSlab texture={bodyTex} width={1.52} height={1.48} depth={0.075} edgeColor="#4a1116" position={[0, 0.74, 0]} />
      <group position={[-0.32, 1.02, 0.07]} rotation={[0, 0, 0.65 + Math.sin(cheerPhase) * 0.25]}>
        <ExtrudedSlab texture={armTex} width={0.52} height={0.52} depth={0.04} position={[-0.14, -0.06, 0]} scale={[-1, 1, 1]} />
      </group>
      <group position={[0.32, 1.02, 0.07]} rotation={[0, 0, -0.65 - Math.sin(cheerPhase) * 0.25]}>
        <ExtrudedSlab texture={armTex} width={0.52} height={0.52} depth={0.04} position={[0.14, -0.06, 0]} />
      </group>
      <group position={[0, 1.56, 0.05]} rotation={[0, 0, Math.sin(cheerPhase * 0.5) * 0.06]}>
        <ExtrudedSlab texture={headTex} width={1.24} height={1.24} depth={0.085} edgeColor="#630d12" />
      </group>
    </group>
  );
};

// ---------------- 5. DOCTOR STRANGE RIG ----------------
export const DoctorStrangeRig: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  headTilt?: number;
  headYaw?: number;
  leftArmAngle?: number;
  rightArmAngle?: number;
  expr: StrangeExpr;
  showShadow?: boolean;
  showEyeGlow?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  headTilt = 0,
  headYaw = 0,
  leftArmAngle = -0.35,
  rightArmAngle = 0.35,
  expr,
  showShadow = true,
  showEyeGlow = true,
}) => {
  const bodyTex = useMemo(() => getStrangeBodyTex(), []);
  const headTex = useMemo(() => getStrangeHeadTex(expr), [expr]);
  const armTex = useMemo(() => getBentArmTex("strange", "#163e57", "#f0c7a4", "#3b2718"), []);

  return (
    <group position={position} rotation={rotation}>
      {showShadow && <GroundShadow radius={0.58} opacity={0.32} />}
      <ExtrudedSlab texture={bodyTex} width={1.48} height={1.52} depth={0.085} edgeColor="#4a0f14" position={[0, 0.76, 0]} />

      {/* Glowing green Eye of Agamotto gem */}
      {showEyeGlow && (
        <mesh position={[0, 1.04, 0.032]}>
          <octahedronGeometry args={[0.048, 0]} />
          <meshStandardMaterial color="#86efac" emissive="#22c55e" emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
      )}

      <group position={[-0.36, 1.02, 0.08]} rotation={[0, 0, leftArmAngle]}>
        <ExtrudedSlab texture={armTex} width={0.56} height={0.56} depth={0.04} position={[-0.14, -0.1, 0]} scale={[-1, 1, 1]} />
      </group>
      <group position={[0.36, 1.02, 0.08]} rotation={[0, 0, rightArmAngle]}>
        <ExtrudedSlab texture={armTex} width={0.56} height={0.56} depth={0.04} position={[0.14, -0.1, 0]} />
      </group>

      <group position={[0, 1.66, 0.06]} rotation={[0, headYaw, headTilt]}>
        <ExtrudedSlab texture={headTex} width={1.42} height={1.42} depth={0.09} edgeColor="#590c12" />
      </group>
    </group>
  );
};

// ---------------- 6. CAPTAIN AMERICA (INFINITY WAR NOMAD — REBUILT!) ----------------
export const CaptainAmericaRig: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  expr?: "relieved" | "shocked";
  armAngle?: number;
}> = ({ position, rotation = [0, 0, 0], expr = "relieved", armAngle = -0.45 }) => {
  const bodyTex = useMemo(() => getCapBodyTex(), []);
  const headTex = useMemo(() => getCapHeadTex(expr), [expr]);
  const armTex = useMemo(() => getBentArmTex("cap", "#1c2f4f", "#5c3b22", "#94a3b8"), []);

  return (
    <group position={position} rotation={rotation}>
      <GroundShadow radius={0.56} />
      <ExtrudedSlab texture={bodyTex} width={1.38} height={1.48} depth={0.08} edgeColor="#141e33" position={[0, 0.74, 0]} />
      <group position={[-0.36, 1.02, 0.07]} rotation={[0, 0, armAngle]}>
        <ExtrudedSlab texture={armTex} width={0.54} height={0.54} depth={0.04} position={[-0.14, -0.12, 0]} scale={[-1, 1, 1]} />
        {/* Silver triangular Wakandan forearm shield */}
        <mesh position={[-0.32, -0.18, 0.04]} rotation={[0, 0, 0.35]}>
          <coneGeometry args={[0.15, 0.42, 3]} />
          <meshStandardMaterial color="#cbd5e1" flatShading metalness={0.65} roughness={0.35} />
        </mesh>
      </group>
      <group position={[0.36, 1.02, 0.07]} rotation={[0, 0, -armAngle]}>
        <ExtrudedSlab texture={armTex} width={0.54} height={0.54} depth={0.04} position={[0.14, -0.12, 0]} />
        <mesh position={[0.32, -0.18, 0.04]} rotation={[0, 0, -0.35]}>
          <coneGeometry args={[0.15, 0.42, 3]} />
          <meshStandardMaterial color="#cbd5e1" flatShading metalness={0.65} roughness={0.35} />
        </mesh>
      </group>
      <group position={[0, 1.62, 0.05]}>
        <ExtrudedSlab texture={headTex} width={1.28} height={1.28} depth={0.09} edgeColor="#3d2818" />
      </group>
    </group>
  );
};

// ---------------- 7. BLACK PANTHER (REBUILT MULTI-PART!) ----------------
export const BlackPantherRig: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  armAngle?: number;
}> = ({ position, rotation = [0, 0, 0], armAngle = -0.52 }) => {
  const bodyTex = useMemo(() => getPantherBodyTex(), []);
  const headTex = useMemo(() => getPantherHeadTex(), []);
  const armTex = useMemo(() => getBentArmTex("panther", "#1b1e2e", "#1b1e2e", "#94a3b8"), []);

  return (
    <group position={position} rotation={rotation}>
      <GroundShadow radius={0.54} />
      <ExtrudedSlab texture={bodyTex} width={1.36} height={1.46} depth={0.08} edgeColor="#141124" position={[0, 0.73, 0]} />
      <group position={[-0.34, 1.0, 0.07]} rotation={[0, 0, armAngle]}>
        <ExtrudedSlab texture={armTex} width={0.52} height={0.52} depth={0.04} position={[-0.14, -0.12, 0]} scale={[-1, 1, 1]} />
      </group>
      <group position={[0.34, 1.0, 0.07]} rotation={[0, 0, -armAngle]}>
        <ExtrudedSlab texture={armTex} width={0.52} height={0.52} depth={0.04} position={[0.14, -0.12, 0]} />
      </group>
      <group position={[0, 1.60, 0.05]}>
        <ExtrudedSlab texture={headTex} width={1.28} height={1.28} depth={0.09} edgeColor="#151726" />
      </group>
    </group>
  );
};
