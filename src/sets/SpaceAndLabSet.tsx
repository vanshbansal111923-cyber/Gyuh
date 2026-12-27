import React, { useMemo } from "react";
import * as THREE from "three";
import { TiamutHead3D, TiamutHand3D } from "../components/TiamutCelestial";

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Starfield + 3D Faceted Planet Earth (Whole OR Molten Mantle Cutaway revealing Celestial Embryo!)
export const SpaceEarthSet: React.FC<{ cutaway: boolean; t: number }> = ({ cutaway, t }) => {
  const stars = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        pos: [
          (seeded(i * 4.1) - 0.5) * 32,
          (seeded(i * 7.7) - 0.5) * 44,
          -12 - seeded(i * 2.3) * 18,
        ] as [number, number, number],
        s: 0.03 + seeded(i * 9.1) * 0.055,
      })),
    []
  );

  // Faceted Earth geometry with vertex-colored oceans & continents
  const earthGeo = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(2.15, 2);
    const pos = geo.attributes.position;
    const cols: number[] = [];
    const ocean = new THREE.Color("#1a5b9c");
    const land = new THREE.Color("#4d8c46");
    const ice = new THREE.Color("#dbeafe");
    const lava = new THREE.Color("#ff6a14");

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const n = Math.sin(x * 1.4 + z * 1.1) * Math.cos(y * 1.6 - x * 0.8);
      let c = n > 0.14 ? land : ocean;
      if (Math.abs(y) > 1.85) c = ice;
      // Subtle glowing crust fissure lines on front face
      if (z > 0.6 && Math.abs(Math.sin(x * 3.1 + y * 2.4)) < 0.09) c = lava;
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return geo;
  }, []);

  const pulse = 1 + Math.sin(t * 5.2) * 0.05;

  return (
    <group>
      {/* Crisp starfield */}
      {stars.map((st, i) => (
        <mesh key={i} position={st.pos}>
          <octahedronGeometry args={[st.s, 0]} />
          <meshBasicMaterial color={i % 5 === 0 ? "#9ed8ff" : "#ffffff"} />
        </mesh>
      ))}

      <group position={[0, 0.25, 0]} rotation={[0.18, t * 0.26, 0.08]}>
        {!cutaway ? (
          <>
            <mesh geometry={earthGeo} castShadow>
              <meshStandardMaterial vertexColors flatShading roughness={0.62} />
            </mesh>
            {/* Atmospheric blue rim halo */}
            <mesh scale={1.06}>
              <icosahedronGeometry args={[2.15, 2]} />
              <meshBasicMaterial color="#4db8ff" transparent opacity={0.14} side={THREE.BackSide} />
            </mesh>
          </>
        ) : (
          <>
            {/* Open outer planetary crust shell (cut open on front hemisphere!) */}
            <mesh rotation={[0, Math.PI, 0]}>
              <sphereGeometry args={[2.22, 18, 14, 0, Math.PI * 1.35]} />
              <meshStandardMaterial color="#1d5b96" flatShading roughness={0.68} side={THREE.DoubleSide} />
            </mesh>
            {/* Glowing molten gold/orange mantle inner bowl */}
            <mesh rotation={[0, Math.PI, 0]}>
              <sphereGeometry args={[1.92, 16, 12, 0, Math.PI * 1.35]} />
              <meshStandardMaterial
                color="#ff7a18"
                emissive="#ff4d00"
                emissiveIntensity={1.35}
                flatShading
                side={THREE.BackSide}
              />
            </mesh>
            {/* Curled glowing Celestial Embryo (Tiamut) pulsing inside Earth's core! */}
            <group scale={0.46 * pulse} position={[0, -0.05, 0.35]}>
              <TiamutHead3D position={[0, 0.35, 0]} scale={0.85} eyeGlow={3.4} />
              {/* Glowing umbilical energy veins feeding from Earth's crust */}
              {[0, 1, 2, 3, 4].map((k) => {
                const a = (k / 5) * Math.PI * 2 + t * 0.4;
                return (
                  <mesh key={k} position={[Math.cos(a) * 1.85, Math.sin(a) * 1.85, -0.2]} rotation={[0, 0, a]}>
                    <boxGeometry args={[2.1, 0.14, 0.14]} />
                    <meshStandardMaterial
                      color="#ffe082"
                      emissive="#ff9c22"
                      emissiveIntensity={2.6}
                      toneMapped={false}
                    />
                  </mesh>
                );
              })}
            </group>
          </>
        )}
      </group>
    </group>
  );
};

// Blue High-Tech Avengers Lab (exact match to reference channel's blue sci-fi lab!)
export const AvengersBlueLabSet: React.FC<{ t: number }> = ({ t }) => {
  const monitorTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#0a1426";
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 240);
    // Header text
    ctx.fillStyle = "#f87171";
    ctx.font = "900 28px sans-serif";
    ctx.fillText("SEISMIC ALERT // CORE BREACH", 24, 48);
    // Spiking red seismograph waveform
    ctx.strokeStyle = "#ff3b3b";
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = 24; x < 488; x += 12) {
      const amp = Math.sin(x * 0.08) * 62 + Math.cos(x * 0.21) * 34;
      const y = 148 + amp;
      x === 24 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      {/* Reflective dark cobalt lab floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial color="#13223b" metalness={0.35} roughness={0.45} />
      </mesh>
      {/* Beveled sci-fi cobalt back wall & angled ribs */}
      <mesh position={[0, 3.6, -5.8]}>
        <boxGeometry args={[18, 8.2, 0.6]} />
        <meshStandardMaterial color="#182c4d" flatShading roughness={0.62} />
      </mesh>
      {[-4.2, -1.6, 1.6, 4.2].map((x, idx) => (
        <group key={idx} position={[x, 3.4, -5.3]}>
          <mesh>
            <boxGeometry args={[0.45, 7.2, 0.55]} />
            <meshStandardMaterial color="#254270" flatShading roughness={0.5} />
          </mesh>
          {/* Glowing vertical cyan conduit strips */}
          <mesh position={[0, 0, 0.3]}>
            <boxGeometry args={[0.1, 6.4, 0.06]} />
            <meshStandardMaterial color="#80f2ff" emissive="#22d3ee" emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Large Spiking Red SEISMOGRAPH Monitor Wall */}
      <mesh position={[0, 3.35, -5.15]}>
        <planeGeometry args={[4.4, 2.1]} />
        <meshBasicMaterial map={monitorTex} />
      </mesh>

      {/* Central Holographic Console Table + Spinning Red Warning Earth Hologram */}
      <group position={[0, 0, 0.6]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.45, 1.15, 0.9, 8]} />
          <meshStandardMaterial color="#1e3252" flatShading metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.95, 1.28, 16]} />
          <meshStandardMaterial color="#70efff" emissive="#22d3ee" emissiveIntensity={2.0} toneMapped={false} />
        </mesh>
        {/* Spinning Red/Orange Earth Hologram warning scan */}
        <group position={[0, 1.68, 0]} rotation={[0.2, t * 1.4, 0]}>
          <mesh>
            <icosahedronGeometry args={[0.56, 1]} />
            <meshBasicMaterial color="#ff4747" wireframe />
          </mesh>
          <mesh scale={0.45 + Math.sin(t * 10) * 0.08}>
            <octahedronGeometry args={[0.52, 0]} />
            <meshStandardMaterial color="#ffca66" emissive="#ff6600" emissiveIntensity={2.6} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// Stormy Indian Ocean — Colossal 3D Tiamut Head & Giant Hand Erupting From Waves!
export const OceanEmergenceSet: React.FC<{ progress: number; t: number }> = ({ progress, t }) => {
  const rise = Math.min(1, progress);
  const oceanGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(52, 52, 34, 34);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, Math.sin(x * 0.8 + z * 0.6) * 0.35 + (seeded(i * 3.1) - 0.5) * 0.25);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const skyTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, "#101624");
    g.addColorStop(0.48, "#29394a");
    g.addColorStop(0.82, "#c25a2b");
    g.addColorStop(1.0, "#ffb866");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      <mesh position={[0, 11, -34]}>
        <planeGeometry args={[68, 44]} />
        <meshBasicMaterial map={skyTex} fog={false} />
      </mesh>

      {/* Dark faceted churning ocean */}
      <mesh geometry={oceanGeo} position={[0, Math.sin(t * 3) * 0.08, 0]} receiveShadow>
        <meshStandardMaterial color="#184354" flatShading roughness={0.38} metalness={0.32} />
      </mesh>

      {/* Colossal 3D Tiamut Head emerging in midground */}
      <TiamutHead3D
        position={[-0.6, -1.6 + rise * 3.4, -7.2]}
        scale={1.55}
        rotation={[0.08, 0.14, 0]}
        eyeGlow={3.2}
      />

      {/* Colossal 3D Articulated Hand smashing up through foreground waves! */}
      <TiamutHand3D
        position={[1.9, -1.9 + rise * 3.8, -4.6]}
        scale={1.25}
        rotation={[-0.12, -0.25, -0.14]}
      />

      {/* Boiling white faceted ocean foam & volcanic steam ring */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r = 2.6 + seeded(i * 5.2) * 1.9;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * r, 0.25 + Math.abs(Math.sin(t * 4 + i)) * 0.45, -5.8 + Math.sin(a) * 1.4]}
            scale={[0.85, 0.55, 0.85]}
          >
            <dodecahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial color="#d8edf5" flatShading roughness={0.85} />
          </mesh>
        );
      })}
    </group>
  );
};
