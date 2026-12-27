import React, { useMemo } from "react";
import * as THREE from "three";

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export const TitanWastelandSet: React.FC<{ t: number }> = ({ t }) => {
  const skyTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, "#3b2324");
    g.addColorStop(0.42, "#8f4526");
    g.addColorStop(0.78, "#de7c3c");
    g.addColorStop(1.0, "#ffc478");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Giant alien ringed planet/moon in Titan sky
    ctx.fillStyle = "rgba(255, 224, 178, 0.26)";
    ctx.beginPath();
    ctx.arc(365, 165, 68, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const groundGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(54, 58, 36, 36);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      const y = dist < 2.5 ? 0 : Math.sin(x * 0.5) * Math.cos(z * 0.45) * 0.45 + (seeded(i) - 0.5) * 0.2;
      pos.setY(i, y);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Floating low-gravity Titan debris rocks drifting gently upward
  const floatRocks = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        x: (i % 2 === 0 ? -1 : 1) * (1.8 + seeded(i * 6.2) * 4.5),
        y0: 1.4 + seeded(i * 3.8) * 3.8,
        z: -2.5 - seeded(i * 8.1) * 11.0,
        r: 0.16 + seeded(i * 2.4) * 0.34,
      })),
    []
  );

  return (
    <group>
      <mesh position={[0, 12, -32]}>
        <planeGeometry args={[64, 44]} />
        <meshBasicMaterial map={skyTex} fog={false} />
      </mesh>

      {/* Cracked rust-ochre Titan wasteland floor */}
      <mesh geometry={groundGeo} receiveShadow>
        <meshStandardMaterial color="#8f4f32" flatShading roughness={0.93} />
      </mesh>

      {/* Tilted Monumental Ruined Alien Monoliths & Broken Ship Ribs (iconic Titan silhouette!) */}
      {[
        [-5.2, 3.6, -11.5, 0.38, 1.4, 8.2],
        [-2.8, 2.8, -14.2, 0.24, 1.1, 6.4],
        [4.8, 4.1, -12.8, -0.42, 1.5, 9.0],
        [2.6, 2.5, -15.5, -0.28, 1.0, 5.8],
      ].map(([x, y, z, rz, w, h], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[0.12, idx * 0.4, rz]} castShadow>
          <boxGeometry args={[w, h, w * 0.85]} />
          <meshStandardMaterial color="#593225" flatShading roughness={0.92} />
        </mesh>
      ))}

      {/* Foreground rubble chunks */}
      {[
        [-2.2, 0.32, 1.2, 0.55],
        [2.4, 0.28, 0.8, 0.48],
        [-2.8, 0.48, -3.5, 0.82],
        [3.1, 0.52, -4.2, 0.88],
      ].map(([x, y, z, r], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[idx, idx * 1.4, 0.3]} castShadow receiveShadow>
          <dodecahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color="#6e3c28" flatShading roughness={0.92} />
        </mesh>
      ))}

      {/* Floating low-gravity Titan stones */}
      {floatRocks.map((rk, i) => (
        <mesh
          key={i}
          position={[rk.x, rk.y0 + Math.sin(t * 1.4 + i) * 0.28, rk.z]}
          rotation={[t * 0.4 + i, t * 0.3, i]}
        >
          <dodecahedronGeometry args={[rk.r, 0]} />
          <meshStandardMaterial color="#633524" flatShading roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};
