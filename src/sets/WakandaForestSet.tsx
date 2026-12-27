import React, { useMemo } from "react";
import * as THREE from "three";

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Tall multi-branched 3D Wakandan Rainforest Tree (staggered across Z for real 3D parallax!)
const ForestTree: React.FC<{ pos: [number, number, number]; scale?: number; rotY?: number }> = ({
  pos,
  scale = 1,
  rotY = 0,
}) => (
  <group position={pos} scale={scale} rotation={[0, rotY, 0]}>
    {/* Tall textured faceted bark trunk */}
    <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.20, 0.38, 5.2, 6]} />
      <meshStandardMaterial color="#5c402c" flatShading roughness={0.94} />
    </mesh>
    {/* Root buttresses gripping forest floor */}
    {[0, 2.1, 4.2].map((a, i) => (
      <mesh key={i} position={[Math.cos(a) * 0.34, 0.35, Math.sin(a) * 0.34]} rotation={[0.35 * Math.sin(a), a, -0.35 * Math.cos(a)]} castShadow>
        <cylinderGeometry args={[0.09, 0.18, 0.9, 5]} />
        <meshStandardMaterial color="#4f3524" flatShading roughness={0.94} />
      </mesh>
    ))}
    {/* Forked upper branches */}
    <mesh position={[-0.75, 4.85, 0.2]} rotation={[0.1, 0, 0.55]} castShadow>
      <cylinderGeometry args={[0.1, 0.16, 2.2, 5]} />
      <meshStandardMaterial color="#573c28" flatShading roughness={0.94} />
    </mesh>
    <mesh position={[0.78, 5.05, -0.15]} rotation={[-0.12, 0, -0.52]} castShadow>
      <cylinderGeometry args={[0.1, 0.16, 2.3, 5]} />
      <meshStandardMaterial color="#573c28" flatShading roughness={0.94} />
    </mesh>
    {/* Sunlit bright green faceted foliage canopies */}
    <mesh position={[0, 5.85, 0]} scale={[2.6, 1.05, 2.3]} castShadow receiveShadow>
      <icosahedronGeometry args={[1.05, 0]} />
      <meshStandardMaterial color="#4e7d34" flatShading roughness={0.86} />
    </mesh>
    <mesh position={[-1.45, 5.35, 0.35]} scale={[1.75, 0.82, 1.6]} rotation={[0, 0.9, 0]} castShadow>
      <icosahedronGeometry args={[0.92, 0]} />
      <meshStandardMaterial color="#67963d" flatShading roughness={0.85} />
    </mesh>
    <mesh position={[1.48, 5.55, -0.25]} scale={[1.8, 0.86, 1.65]} rotation={[0, 1.8, 0]} castShadow>
      <icosahedronGeometry args={[0.94, 0]} />
      <meshStandardMaterial color="#3d692a" flatShading roughness={0.87} />
    </mesh>
    <mesh position={[0.15, 6.45, 0.1]} scale={[1.7, 0.7, 1.55]} rotation={[0, 2.4, 0]}>
      <icosahedronGeometry args={[0.85, 0]} />
      <meshStandardMaterial color="#7dad44" flatShading roughness={0.82} />
    </mesh>
  </group>
);

// Lush faceted 3D forest fern cluster
const ForestFern: React.FC<{ pos: [number, number, number]; scale?: number; rotY?: number }> = ({
  pos,
  scale = 1,
  rotY = 0,
}) => (
  <group position={pos} scale={scale} rotation={[0, rotY, 0]}>
    {[0, 1, 2, 3, 4].map((k) => {
      const a = (k / 5) * Math.PI * 2;
      return (
        <mesh key={k} position={[Math.cos(a) * 0.28, 0.16, Math.sin(a) * 0.28]} rotation={[0.55, a, 0]}>
          <coneGeometry args={[0.14, 0.65, 3]} />
          <meshStandardMaterial color={k % 2 === 0 ? "#4e8032" : "#6ca13f"} flatShading roughness={0.85} />
        </mesh>
      );
    })}
  </group>
);

export const WakandaForestSet: React.FC<{ showDappledSunbeams?: boolean }> = ({
  showDappledSunbeams = true,
}) => {
  // Bright sunlit olive-moss forest clearing terrain with dirt path & gentle slopes
  const groundGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(56, 68, 44, 44);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors: number[] = [];
    const sunlitGrass = new THREE.Color("#7ea148");
    const deepMoss = new THREE.Color("#496e2f");
    const dirtPath = new THREE.Color("#876b48");

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const n = seeded(i * 1.43);
      const clearDist = Math.hypot(x * 0.85, z - 0.5);
      let y = 0;
      let col: THREE.Color;

      if (clearDist < 2.9) {
        y = (Math.sin(x * 1.8) * Math.cos(z * 1.6)) * 0.025;
        col = dirtPath.clone().lerp(sunlitGrass, clamp01((clearDist - 1.1) / 1.8) * 0.75 + n * 0.2);
      } else {
        y = Math.min(2.4, (clearDist - 2.9) * 0.11) + Math.sin(x * 0.55) * Math.cos(z * 0.5) * 0.28 + (n - 0.5) * 0.14;
        col = sunlitGrass.clone().lerp(deepMoss, n * 0.85);
      }
      pos.setY(i, y);
      colors.push(col.r, col.g, col.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Bright pale daylight blue sky gradient (exact match to Wakanda reference!)
  const skyTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, "#63a4d6");
    grad.addColorStop(0.42, "#9ecce6");
    grad.addColorStop(0.76, "#d4ecf2");
    grad.addColorStop(1.0, "#f5f4dc");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    // Warm sunlit midday glow peeking through treetops
    const sun = ctx.createRadialGradient(340, 175, 18, 340, 175, 220);
    sun.addColorStop(0.0, "rgba(255, 252, 230, 0.92)");
    sun.addColorStop(0.45, "rgba(255, 245, 200, 0.38)");
    sun.addColorStop(1.0, "rgba(255, 245, 200, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const ferns = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        return {
          pos: [
            side * (1.85 + seeded(i * 4.7) * 5.2),
            0.02,
            3.8 - seeded(i * 9.3) * 16.5,
          ] as [number, number, number],
          scale: 0.75 + seeded(i * 2.1) * 0.85,
          rotY: seeded(i * 6.5) * Math.PI * 2,
        };
      }),
    []
  );

  const boulders = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const r = 0.25 + seeded(i * 3.9) * 0.58;
        return {
          pos: [side * (2.2 + seeded(i * 5.2) * 5.4), r * 0.35, 3.6 - i * 1.1] as [number, number, number],
          rot: [seeded(i) * 3, seeded(i + 4) * 3, seeded(i + 9) * 3] as [number, number, number],
          scale: [r * 1.25, r * 0.75, r] as [number, number, number],
        };
      }),
    []
  );

  return (
    <group>
      {/* Bright blue daylight sky backdrop */}
      <mesh position={[0, 13, -34]}>
        <planeGeometry args={[64, 46]} />
        <meshBasicMaterial map={skyTex} fog={false} />
      </mesh>

      {/* Sunlit mossy forest floor */}
      <mesh geometry={groundGeo} receiveShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.9} />
      </mesh>

      {/* Distant misty Wakandan Golden City spires peeking above far trees */}
      {[
        [-4.5, 4.8, -26, 0.9, 9.2],
        [-1.8, 6.2, -28, 1.1, 12.4],
        [1.4, 5.4, -27, 0.95, 10.6],
        [4.2, 4.2, -26, 0.85, 8.2],
      ].map(([x, y, z, r, h], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <cylinderGeometry args={[r * 0.32, r, h, 6]} />
          <meshStandardMaterial color="#8fb5c9" flatShading roughness={0.65} />
        </mesh>
      ))}

      {/* Low Wakandan stone retaining wall cutting horizontally across midground (gives huge 3D depth!) */}
      <mesh position={[-3.6, 0.45, -6.2]} rotation={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.92, 0.52]} />
        <meshStandardMaterial color="#9c8a72" flatShading roughness={0.86} />
      </mesh>
      <mesh position={[3.9, 0.45, -6.6]} rotation={[0, -0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.92, 0.52]} />
        <meshStandardMaterial color="#9c8a72" flatShading roughness={0.86} />
      </mesh>

      {/* Staggered 3D Forest Trees across Foreground, Midground & Background (real depth parallax!) */}
      <ForestTree pos={[-3.3, 0, -2.6]} scale={1.08} rotY={0.4} />
      <ForestTree pos={[3.4, 0, -3.1]} scale={1.12} rotY={1.9} />
      <ForestTree pos={[-5.4, 0, -7.8]} scale={1.28} rotY={2.7} />
      <ForestTree pos={[5.2, 0, -8.4]} scale={1.32} rotY={0.8} />
      <ForestTree pos={[-2.1, 0, -11.5]} scale={1.18} rotY={3.5} />
      <ForestTree pos={[2.4, 0, -12.2]} scale={1.22} rotY={4.8} />
      <ForestTree pos={[-6.8, 0, -15.5]} scale={1.45} rotY={1.1} />
      <ForestTree pos={[6.6, 0, -16.2]} scale={1.42} rotY={2.2} />
      <ForestTree pos={[0.2, 0, -18.5]} scale={1.38} rotY={0.3} />

      {/* Mossy forest boulders & ferns */}
      {boulders.map((b, i) => (
        <mesh key={i} position={b.pos} rotation={b.rot} scale={b.scale} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#6b7360" : "#7c7565"} flatShading roughness={0.9} />
        </mesh>
      ))}
      {ferns.map((f, i) => (
        <ForestFern key={i} pos={f.pos} scale={f.scale} rotY={f.rotY} />
      ))}

      {/* Soft diagonal sunlit god-ray shafts cutting down through the bright Wakanda canopy */}
      {showDappledSunbeams && (
        <group>
          {[
            [-1.8, 4.2, -3.5, 1.3],
            [0.6, 4.6, -5.2, 1.6],
            [2.4, 4.0, -4.0, 1.1],
          ].map(([x, y, z, w], idx) => (
            <mesh key={idx} position={[x, y, z]} rotation={[0, 0, -0.32]}>
              <planeGeometry args={[w, 10.5]} />
              <meshBasicMaterial
                color="#fff6cf"
                transparent
                opacity={0.11}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}
