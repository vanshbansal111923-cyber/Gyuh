import React from "react";
import { useThree } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  Vignette,
  BrightnessContrast,
  HueSaturation,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import syncData from "../data/sync.json";
import { WakandaForestSet } from "../sets/WakandaForestSet";
import { AvengersCompoundSet, CitySkylineSet } from "../sets/CompoundAndCitySet";
import { SpaceEarthSet, AvengersBlueLabSet, OceanEmergenceSet } from "../sets/SpaceAndLabSet";
import { TitanWastelandSet } from "../sets/TitanWastelandSet";
import {
  ThorRig,
  ThanosRig,
  HeroGauntlet3D,
  IronManRig,
  SpiderManRig,
  DoctorStrangeRig,
  CaptainAmericaRig,
  BlackPantherRig,
} from "../components/HeroRigs";
import { TiamutHead3D } from "../components/TiamutCelestial";
import {
  TightLightningArcs,
  InfinityRainbowBeam,
  EldritchMandala,
  FloatingTimeStone,
  ImpactBurst,
} from "../components/VFXLibrary";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

// Natural cartoon blink cycle (blinks cleanly for 0.11s every ~2.9s)
const isBlinking = (t: number, offset = 0) => ((t + offset) % 2.95) > 2.84;

export const MasterDirectorScene: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene } = useThree();
  const s = syncData.shots;

  // Determine active shot 1..21 from Whisper-synced timestamps
  const ordered: Array<[number, number]> = [
    [1, s.s01_wakanda_drop],
    [2, s.s02_target_head],
    [3, s.s03_stormbreaker_beam],
    [4, s.s04_thor_eyes_closeup],
    [5, s.s05_head_cleave],
    [6, s.s06_gauntlet_drop],
    [7, s.s07_wakanda_victory],
    [8, s.s08_tony_returns],
    [9, s.s09_peter_alive],
    [10, s.s10_nyc_no_blip],
    [11, s.s11_space_problem],
    [12, s.s12_earth_cutaway],
    [13, s.s13_earthquakes],
    [14, s.s14_avengers_lab],
    [15, s.s15_tiamut_ocean],
    [16, s.s16_titan_twist],
    [17, s.s17_14_million],
    [18, s.s18_vision_portal],
    [19, s.s19_time_stone_trade],
    [20, s.s20_tony_kneeling],
    [21, s.s21_strange_closer],
  ];

  let shot = 1;
  let shotStart = 0;
  let shotEnd = syncData.durationSeconds;
  for (let i = 0; i < ordered.length; i++) {
    if (t >= ordered[i][1]) {
      shot = ordered[i][0];
      shotStart = ordered[i][1];
      shotEnd = i + 1 < ordered.length ? ordered[i + 1][1] : syncData.durationSeconds;
    }
  }
  const lt = Math.max(0, t - shotStart);
  const dur = Math.max(0.2, shotEnd - shotStart);
  const p = clamp01(lt / dur);
  const bob = Math.sin(t * 4.8) * 0.032;

  // Per-environment lighting & atmosphere config (BRIGHT DAYLIGHT for Wakanda & Compound!)
  let bgHex = "#9ecce6";
  let fogHex = "#b8dce8";
  let fogDensity = 0.022;
  let hemiSky = "#e8f6ff";
  let hemiGround = "#6e8750";
  let hemiInt = 1.25;
  let keyCol = "#fff3d6";
  let keyInt = 2.65;
  let rimCol = "#9ce3ff";
  let rimInt = 1.15;
  let vigDark = 0.20; // Subtle vignette — NEVER darkens bright daylight Wakanda!

  let camPos: [number, number, number] = [0, 1.5, 7.2];
  let camLook: [number, number, number] = [0, 1.3, 0];
  let camRoll = 0;

  // Configure world palette & dynamic camera angle for each of the 21 shots
  if (shot <= 7) {
    // ACT 1: BRIGHT SUNLIT WAKANDA FOREST
    bgHex = "#9bcce6";
    fogHex = "#bedfe8";
    fogDensity = 0.024;
    hemiSky = "#eef9ff";
    hemiGround = "#728c4a";
    hemiInt = 1.35;
    keyCol = "#fff5dc";
    keyInt = 2.75;
    rimCol = "#90e4ff";
    rimInt = 1.1;
    vigDark = 0.18;

    if (shot === 1) {
      // Extreme low-angle upward hero shot looking through sunlit green trees as Thor drops in!
      camPos = [0.25, 0.58, 6.2 - p * 0.7];
      camLook = [0, 2.25 - easeOut(p) * 0.45, 0];
    } else if (shot === 2) {
      // Tight foreground 3/4 shot on smug Thanos raising Gauntlet
      camPos = [-0.45, 1.65, 5.4 - p * 0.55];
      camLook = [0.12, 1.68, 0.4];
    } else if (shot === 3) {
      // Dynamic diagonal Dutch tilt tracking Stormbreaker slicing the rainbow Infinity Beam!
      camPos = [0.05, 1.62, 7.35 - p * 0.5];
      camLook = [0, 1.48, 0];
      camRoll = -0.09;
    } else if (shot === 4) {
      // Tight heroic close-up on Thor's glowing lightning eyes & clenched teeth!
      camPos = [0, 1.72, 3.65 - p * 0.45];
      camLook = [0, 1.68, 0];
    } else if (shot === 5) {
      // Staggered depth two-shot — BOTH Thor & Thanos safely inside 9:16 margins!
      const impEl = lt - 0.42;
      const shk = impEl > 0 && impEl < 0.42 ? (1 - impEl / 0.42) * 0.18 : 0;
      camPos = [0.08 + Math.sin(t * 110) * shk, 1.56 + Math.cos(t * 95) * shk, 7.45 - p * 0.65];
      camLook = [0.08, 1.52, 0];
    } else if (shot === 6) {
      // Macro ground-level shot on mossy forest dirt — Gauntlet drops & leaves kick up!
      const dropEl = lt - 0.52;
      const shk = dropEl > 0 && dropEl < 0.25 ? (1 - dropEl / 0.25) * 0.07 : 0;
      camPos = [0.12 + Math.sin(t * 95) * shk, 0.62 + Math.cos(t * 82) * shk, 4.45 - p * 0.35];
      camLook = [0, 0.36, 1.8];
    } else {
      // Shot 7: Slow parallax dolly past bright trees revealing Cap & Black Panther alive!
      camPos = [-0.45 + p * 0.9, 1.48, 6.95 + p * 0.65];
      camLook = [0, 1.32, -0.5];
    }
  } else if (shot <= 10) {
    // ACT 2: SUNNY AVENGERS COMPOUND & BRIGHT NYC
    bgHex = "#7fc2e6";
    fogHex = "#c7e6f5";
    fogDensity = 0.018;
    hemiSky = "#f0f9ff";
    hemiGround = "#729952";
    hemiInt = 1.4;
    keyCol = "#fff6e0";
    keyInt = 2.8;
    vigDark = 0.16;

    if (shot === 8) {
      // Low-angle hero shot — Benatar lands behind Tony Stark / Mark 50
      camPos = [0.32, 0.92, 5.8 - p * 0.65];
      camLook = [-0.08, 1.48, -0.5];
    } else if (shot === 9) {
      // Energetic medium two-shot: Iron Spider + smiling Tony Stark!
      camPos = [0, 1.38, 6.75 - p * 0.35];
      camLook = [0, 1.28, 0];
    } else {
      // Shot 10: Sweeping upward crane over sunlit NYC skyscrapers
      camPos = [0, 1.8 + p * 3.8, 6.8 - p * 2.2];
      camLook = [0, 3.8 + p * 2.6, -12];
    }
  } else if (shot === 11 || shot === 12) {
    // ACT 3A: DEEP SPACE EARTH & MOLTEN CELESTIAL CUTAWAY
    bgHex = "#060914";
    fogHex = "#060914";
    fogDensity = 0.008;
    hemiSky = "#7ab8ff";
    hemiGround = "#26140c";
    hemiInt = 0.65;
    keyCol = "#fff0d6";
    keyInt = 2.4;
    rimCol = "#38bdf8";
    rimInt = 1.5;
    vigDark = 0.36;

    if (shot === 11) {
      camPos = [0, 0.4, 8.2 - p * 1.4];
      camLook = [0, 0.25, 0];
    } else {
      camPos = [Math.sin(p * 0.45) * 1.6, 0.55, 6.6 - p * 0.8];
      camLook = [0, 0.2, 0];
    }
  } else if (shot === 13) {
    // ACT 3B: VIOLENT EARTHQUAKE FRACTURING CITY STREET
    bgHex = "#707882";
    fogHex = "#8c867e";
    fogDensity = 0.032;
    hemiSky = "#cbd5e1";
    hemiGround = "#7c3b1c";
    hemiInt = 1.1;
    keyCol = "#ffdfb8";
    keyInt = 2.2;
    vigDark = 0.28;

    const eqX = Math.sin(t * 78) * 0.14;
    const eqY = Math.cos(t * 64) * 0.11;
    camPos = [eqX, 1.35 + eqY, 5.4 - p * 1.2];
    camLook = [0, 2.2, -7.5];
  } else if (shot === 14) {
    // ACT 3C: BLUE HIGH-TECH AVENGERS LAB
    bgHex = "#0c1930";
    fogHex = "#102445";
    fogDensity = 0.032;
    hemiSky = "#6cd4ff";
    hemiGround = "#101a2e";
    hemiInt = 0.95;
    keyCol = "#a8e6ff";
    keyInt = 1.9;
    rimCol = "#ff4d4d";
    rimInt = 1.35;
    vigDark = 0.32;

    camPos = [0, 2.15, 6.8 - p * 0.55];
    camLook = [0, 1.45, -1.0];
  } else if (shot === 15) {
    // ACT 3D: STORMY INDIAN OCEAN — COLOSSAL TIAMUT EMERGENCE
    bgHex = "#1a2533";
    fogHex = "#4f4645";
    fogDensity = 0.025;
    hemiSky = "#93b5c9";
    hemiGround = "#3d2214";
    hemiInt = 1.05;
    keyCol = "#ffa65c";
    keyInt = 2.55;
    rimCol = "#5cd2ff";
    rimInt = 1.25;
    vigDark = 0.30;

    const rumble = Math.sin(t * 65) * 0.06;
    camPos = [rumble, 1.15, 4.6 + p * 0.8];
    camLook = [0.25, 2.55 + p * 0.85, -6.2];
  } else {
    // ACT 4: RUINED ORANGE WASTELAND OF TITAN (DOCTOR STRANGE'S TWIST!)
    bgHex = "#783c24";
    fogHex = "#a6542d";
    fogDensity = 0.028;
    hemiSky = "#ffc288";
    hemiGround = "#3b1b18";
    hemiInt = 1.1;
    keyCol = "#ffb875";
    keyInt = 2.45;
    rimCol = shot >= 19 ? "#34d399" : "#ff9b3d";
    rimInt = 1.65;
    vigDark = 0.28;

    if (shot === 16) {
      // Strange levitating with spinning Eldritch rings
      camPos = [0, 1.68, 6.4 - p * 0.95];
      camLook = [0, 1.72, 0];
    } else if (shot === 17) {
      // Tight close-up on Strange's head whipping rapidly through 14,000,605 futures!
      camPos = [0, 1.72, 3.65 - p * 0.35];
      camLook = [0, 1.68, 0];
    } else if (shot === 18) {
      // Portal zoom-through showing Earth shattering
      camPos = [0, 0.35, 6.5 - p * 1.35];
      camLook = [0, 0.25, 0];
    } else if (shot === 19) {
      // Dramatic staggered side-angle: Strange floating emerald Time Stone toward Thanos!
      camPos = [-0.25, 1.48, 7.15 - p * 0.55];
      camLook = [0.05, 1.42, 0];
    } else if (shot === 20) {
      // Emotional cutaway: battered Tony Stark kneeling in foreground shock, Strange calm behind
      camPos = [-0.35, 1.24, 5.65 - p * 0.45];
      camLook = [-0.15, 1.18, 0];
    } else {
      // Shot 21: Slow solemn close-up push-in on Strange + Time Stone + faint golden Tiamut shadow
      camPos = [0, 1.65, 4.45 - p * 0.72];
      camLook = [0, 1.62, 0];
    }
  }

  // Apply deterministic camera & fog synchronously BEFORE frame draw (zero 1-frame lag!)
  camera.position.set(camPos[0], camPos[1], camPos[2]);
  camera.lookAt(camLook[0], camLook[1], camLook[2]);
  if (camRoll !== 0) {
    camera.rotation.z += camRoll;
  }
  camera.updateMatrixWorld();
  if (scene.fog && scene.fog instanceof THREE.FogExp2) {
    scene.fog.color.set(fogHex);
    scene.fog.density = fogDensity;
  }

  // Shot-specific animation math
  const s5Impact = shot === 5 ? lt - 0.42 : -1;
  const s5Lunge = shot === 5 ? easeOut(clamp01(lt / 0.42)) : 0;
  const s5Hit = shot === 5 ? easeOut(clamp01(s5Impact / 0.35)) : 0;

  const s6DropP = shot === 6 ? clamp01(lt / 0.52) : 0;
  const s6BounceEl = shot === 6 ? lt - 0.52 : -1;
  const s6GauntletY =
    s6DropP < 1
      ? 1.75 * (1 - s6DropP * s6DropP)
      : Math.abs(Math.sin(s6BounceEl * 9.5)) * Math.exp(-s6BounceEl * 4.5) * 0.24;

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fogExp2 attach="fog" args={[fogHex, fogDensity]} />

      {/* PROPER 3-POINT + DYNAMIC ENERGY LIGHTING */}
      <hemisphereLight args={[hemiSky, hemiGround, hemiInt]} />
      <directionalLight
        position={[-6, 13, 8]}
        intensity={keyInt}
        color={keyCol}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0008}
      />
      <directionalLight position={[6, 6, -8]} intensity={rimInt} color={rimCol} />

      {/* ==================== ACT 1: BRIGHT DAYLIGHT WAKANDA FOREST ==================== */}
      {shot <= 7 && <WakandaForestSet showDappledSunbeams />}

      {shot === 1 && (
        <>
          <ThorRig
            position={[0, 3.1 - easeOut(p) * 1.95, 0.2]}
            rotation={[0, 0.1, -0.12]}
            axeAngle={0.95 - p * 0.35}
            leftArmAngle={-0.35}
            expr="fierce"
            showShadow={false}
          />
          <TightLightningArcs origin={[0.45, 4.4 - easeOut(p) * 1.95, 0.35]} t={t} radius={0.62} />
          <pointLight position={[0.4, 2.8, 1.0]} intensity={2.4} distance={9} color="#6df0ff" />
        </>
      )}

      {shot === 2 && (
        <ThanosRig
          position={[0.12, bob * 0.5, 0.45]}
          rotation={[0, -0.18, 0]}
          gauntletAngle={0.28 + Math.sin(t * 4) * 0.05}
          stoneGlow={2.2}
          expr={isBlinking(t, 0.6) ? "blink" : "smug"}
        />
      )}

      {shot === 3 && (
        <>
          <ThorRig
            position={[-0.92, 0.55 + Math.sin(p * Math.PI) * 0.35, 0.25]}
            rotation={[0, 0.15, -0.14]}
            axeAngle={-0.75}
            expr="fierce"
            showShadow={false}
          />
          <ThanosRig
            position={[0.92, 0, -0.15]}
            rotation={[0, -0.16, 0]}
            gauntletAngle={0.12}
            stoneGlow={2.8}
            expr="smug"
          />
          {/* 6-Stone Rainbow Infinity Beam split by crackling Stormbreaker! */}
          <InfinityRainbowBeam position={[0.12, 1.52, 0.22]} rotation={[0, 0, 0.06]} length={1.55} t={t} />
          <TightLightningArcs origin={[-0.25, 1.62, 0.38]} t={t} radius={0.55} />
        </>
      )}

      {shot === 4 && (
        <>
          <ThorRig
            position={[0, bob * 0.4, 0]}
            rotation={[0, 0.06, 0]}
            axeAngle={0.65}
            expr="fierce"
          />
          <TightLightningArcs origin={[0.55, 2.05, 0.28]} t={t} radius={0.52} />
          <pointLight position={[0, 1.8, 1.2]} intensity={2.8} distance={8} color="#74f2ff" />
        </>
      )}

      {shot === 5 && (
        <>
          <ThorRig
            position={[-0.78 + s5Lunge * 0.48, Math.sin(s5Lunge * Math.PI) * 0.42, 0.35]}
            rotation={[0, 0.18, -s5Lunge * 0.14]}
            axeAngle={1.0 - s5Lunge * 1.95}
            expr="fierce"
          />
          <ThanosRig
            position={[0.64 + s5Hit * 0.18, 0, -0.12]}
            rotation={[0, -0.14, -s5Hit * 0.36]}
            headTilt={-s5Hit * 0.28}
            gauntletAngle={-0.1 - s5Hit * 0.9}
            stoneGlow={s5Impact > 0 ? 0.6 : 2.1}
            expr={s5Impact >= 0 ? "shocked" : "smug"}
          />
          <TightLightningArcs
            origin={[0.25, 2.08, 0.42]}
            t={t}
            radius={s5Impact >= 0 ? 0.72 : 0.48}
          />
          <ImpactBurst origin={[0.32, 2.12, 0.42]} elapsed={s5Impact} mode="cyan" />
          <pointLight
            position={[0.32, 2.1, 1.1]}
            intensity={s5Impact >= 0 && s5Impact < 0.45 ? 8.5 * (1 - s5Impact / 0.45) : 2.0}
            distance={10}
            color="#7af5ff"
          />
        </>
      )}

      {shot === 6 && (
        <>
          {/* Fallen Thanos in soft background depth */}
          <ThanosRig
            position={[1.1, 0.36, -2.5]}
            rotation={[0, 0, -1.48]}
            gauntletAngle={0}
            showGauntlet={false}
            showShadow={false}
            expr="defeated"
          />
          {/* Crisp Gold Hero Gauntlet slams onto sunlit mossy floor — 6 small stones dim out! */}
          <HeroGauntlet3D
            position={[0, 0.34 + s6GauntletY, 1.82]}
            rotation={[-0.36, 0.14, -0.18 + (1 - s6DropP) * 0.95]}
            stoneGlow={Math.max(0.25, 2.2 - Math.max(0, s6BounceEl) * 1.6)}
          />
          <ImpactBurst origin={[0, 0.12, 1.82]} elapsed={s6BounceEl} mode="leaves" />
        </>
      )}

      {shot === 7 && (
        <>
          <ThorRig
            position={[0, bob * 0.5, 0.15]}
            rotation={[0, 0.06, 0]}
            axeAngle={-1.18}
            leftArmAngle={-0.65}
            expr={isBlinking(t) ? "blink" : "solemn"}
          />
          {/* Rebuilt Hero-Grade Captain America (Nomad) & Black Panther standing alive in sunbeams! */}
          <CaptainAmericaRig
            position={[-1.18, bob * 0.4, -1.45]}
            rotation={[0, 0.18, 0]}
            expr="relieved"
          />
          <BlackPantherRig
            position={[1.22, -bob * 0.4, -1.55]}
            rotation={[0, -0.18, 0]}
          />
        </>
      )}

      {/* ==================== ACT 2: SUNNY COMPOUND & NYC ==================== */}
      {(shot === 8 || shot === 9) && (
        <AvengersCompoundSet shipY={shot === 8 ? 5.6 - easeOut(p) * 3.2 : 2.4} />
      )}

      {shot === 8 && (
        <IronManRig
          position={[0.05, shot === 8 && p < 0.35 ? (1 - easeOut(p / 0.35)) * 1.6 : bob * 0.5, 0.25]}
          rotation={[0, -0.08, 0]}
          masked={p < 0.48}
          tonyExpr={isBlinking(t, 0.3) ? "blink" : "happy"}
          rightArmAngle={-0.45}
          leftArmAngle={-0.55}
        />
      )}

      {shot === 9 && (
        <>
          <IronManRig
            position={[-0.68, bob * 0.5, 0.1]}
            rotation={[0, 0.16, 0]}
            masked={false}
            tonyExpr={isBlinking(t, 0.2) ? "blink" : "happy"}
            rightArmAngle={0.35}
          />
          <SpiderManRig
            position={[0.72, Math.abs(Math.sin(t * 6.5)) * 0.24, 0.2]}
            rotation={[0, -0.18, 0]}
            happy
            cheerPhase={t * 8.0}
          />
        </>
      )}

      {shot === 10 && <CitySkylineSet mode="sunny" t={t} />}

      {/* ==================== ACT 3: CELESTIAL EMERGENCE ==================== */}
      {(shot === 11 || shot === 12) && <SpaceEarthSet cutaway={shot === 12} t={t} />}
      {shot === 13 && <CitySkylineSet mode="quake" t={t} />}

      {shot === 14 && (
        <>
          <AvengersBlueLabSet t={t} />
          {/* Tony, Thor & Nomad Cap staring in wide-eyed cartoon shock at holographic breach scan! */}
          <IronManRig
            position={[-0.98, 0, -1.35]}
            rotation={[0, 0.24, 0]}
            masked={false}
            tonyExpr="shocked"
            rightArmAngle={0.18}
          />
          <ThorRig
            position={[0, 0, -1.65]}
            rotation={[0, 0, 0]}
            axeAngle={-0.95}
            expr="shocked"
            showAxe={false}
          />
          <CaptainAmericaRig
            position={[1.02, 0, -1.35]}
            rotation={[0, -0.24, 0]}
            expr="shocked"
          />
          <pointLight position={[0, 2.0, 0.6]} intensity={3.2} distance={8} color="#ff4444" />
        </>
      )}

      {shot === 15 && <OceanEmergenceSet progress={p} t={t} />}

      {/* ==================== ACT 4: TITAN & DOCTOR STRANGE'S TWIST ==================== */}
      {(shot === 16 || shot === 17 || shot === 19 || shot === 20 || shot === 21) && (
        <TitanWastelandSet t={t} />
      )}

      {shot === 16 && (
        <>
          <DoctorStrangeRig
            position={[0, 0.45 + Math.sin(t * 2.8) * 0.14, 0.1]}
            leftArmAngle={0.22}
            rightArmAngle={-0.22}
            expr="trance"
            showShadow={false}
          />
          <EldritchMandala position={[0, 1.85, -0.45]} radius={1.65} color="#ff9224" t={t} speed={1.1} />
          <EldritchMandala position={[-0.78, 1.32, 0.32]} radius={0.44} color="#ffb347" t={t} speed={-2.4} />
          <EldritchMandala position={[0.78, 1.32, 0.32]} radius={0.44} color="#ffb347" t={t} speed={2.4} />
          <pointLight position={[0, 1.8, 1.2]} intensity={2.6} distance={8} color="#ff9933" />
        </>
      )}

      {shot === 17 && (
        <>
          {/* Rapidly whipping head simulating 14,000,605 futures! */}
          <DoctorStrangeRig
            position={[0, 0.12, 0]}
            headYaw={Math.sin(t * 26) * 0.42}
            headTilt={Math.cos(t * 21) * 0.12}
            leftArmAngle={0.35}
            rightArmAngle={-0.35}
            expr="trance"
          />
          <EldritchMandala position={[0, 1.82, -0.45]} radius={1.85} color="#ff9224" t={t} speed={3.8} />
          <EldritchMandala position={[0, 1.82, -0.62]} radius={2.35} color="#ffd166" t={t} speed={-2.6} />
          <pointLight position={[0, 1.8, 1.4]} intensity={3.2} distance={8} color="#ffa53b" />
        </>
      )}

      {shot === 18 && (
        <>
          {/* Inside fiery Sling-Ring Vision Portal — Earth fractures with Tiamut glowing inside! */}
          <SpaceEarthSet cutaway t={t * 1.4} />
          <EldritchMandala position={[0, 0.25, 2.3]} radius={2.25} color="#ff8c1a" t={t} speed={2.2} />
        </>
      )}

      {shot === 19 && (
        <>
          <DoctorStrangeRig
            position={[-0.75, bob * 0.4, 0.2]}
            rotation={[0, 0.16, 0]}
            rightArmAngle={0.55}
            leftArmAngle={-0.45}
            expr={isBlinking(t, 0.4) ? "blink" : "calm"}
          />
          <ThanosRig
            position={[0.88, 0, -0.25]}
            rotation={[0, -0.2, 0]}
            gauntletAngle={0.22}
            stoneGlow={1.5}
            expr="smug"
          />
          {/* Floating Emerald Time Stone gliding cleanly from Strange toward Thanos */}
          <FloatingTimeStone position={[-0.08 + p * 0.42, 1.56 + Math.sin(t * 4) * 0.06, 0.42]} t={t} scale={1.1} />
          <pointLight position={[0.1, 1.6, 1.2]} intensity={4.2} distance={9} color="#34d399" />
        </>
      )}

      {shot === 20 && (
        <>
          {/* Battered Tony kneeling in foreground rubble staring up in shock; Strange calm behind */}
          <IronManRig
            position={[-0.48, -0.35, 0.72]}
            rotation={[0, 0.18, 0.08]}
            masked={false}
            tonyExpr="shocked"
            leftArmAngle={-0.85}
            rightArmAngle={0.18}
          />
          <DoctorStrangeRig
            position={[0.68, 0, -1.05]}
            rotation={[0, -0.14, 0]}
            expr="calm"
          />
        </>
      )}

      {shot === 21 && (
        <>
          {/* Iconic solemn closer: Doctor Strange lit by Emerald Time Stone, faint golden Tiamut looming behind! */}
          <DoctorStrangeRig
            position={[0, bob * 0.35, 0.25]}
            leftArmAngle={-0.38}
            rightArmAngle={0.42}
            expr={isBlinking(t, 1.1) ? "blink" : "intense"}
          />
          <FloatingTimeStone position={[0.55, 1.38 + Math.sin(t * 3) * 0.04, 0.65]} t={t} scale={0.78} />
          <pointLight position={[0.5, 1.5, 1.3]} intensity={3.8} distance={8} color="#34d399" />
          {/* Ominous golden Celestial silhouette looming far in the Titan sky */}
          <TiamutHead3D position={[0, 2.8, -10.5]} scale={1.45} eyeGlow={2.2} />
        </>
      )}

      {/* SELECTIVE BLOOM + CINEMATIC ACES COLOR GRADING (SwiftShader-safe!) */}
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={1.08} intensity={0.62} radius={0.55} />
        <BrightnessContrast brightness={0.01} contrast={0.08} />
        <HueSaturation saturation={0.12} />
        <Vignette eskil={false} offset={0.28} darkness={vigDark} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
};
