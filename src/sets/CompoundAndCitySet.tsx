import React, { useMemo } from "react";
import * as THREE from "three";

// Bright Daylight Avengers Compound (Upstate NY) + Descending Benatar Ship
export const AvengersCompoundSet: React.FC<{ shipY: number }> = ({ shipY }) => {
  const skyTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, "#3b82c4");
    g.addColorStop(0.55, "#8ecae6");
    g.addColorStop(1.0, "#e6f5fa");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      <mesh position={[0, 12, -34]}>
        <planeGeometry args={[66, 44]} />
        <meshBasicMaterial map={skyTex} fog={false} />
      </mesh>

      {/* Sunlit manicured green lawn + concrete landing pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[58, 58]} />
        <meshStandardMaterial color="#67963e" flatShading roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.5]} receiveShadow>
        <circleGeometry args={[3.8, 12]} />
        <meshStandardMaterial color="#9aa4b2" flatShading roughness={0.85} />
      </mesh>
      {/* Yellow helipad H-ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -0.5]}>
        <ringGeometry args={[2.5, 2.75, 24]} />
        <meshBasicMaterial color="#f5cf47" />
      </mesh>

      {/* Modern Glass & White-Concrete Avengers HQ Building */}
      <group position={[0, 0, -11.5]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[12.5, 4.4, 4.2]} />
          <meshStandardMaterial color="#dce4ee" flatShading roughness={0.65} />
        </mesh>
        {/* Reflective glass facade window strip */}
        <mesh position={[0, 2.1, 2.12]}>
          <boxGeometry args={[11.6, 2.8, 0.08]} />
          <meshStandardMaterial color="#5889b0" metalness={0.55} roughness={0.22} />
        </mesh>
        {/* Cantilevered glass roof wing */}
        <mesh position={[0, 4.6, 0.5]} castShadow>
          <boxGeometry args={[14.2, 0.45, 5.4]} />
          <meshStandardMaterial color="#f1f5f9" flatShading roughness={0.55} />
        </mesh>
        {/* Iconic Red Avengers "A" Logo on HQ facade */}
        <group position={[0, 3.35, 2.28]}>
          <mesh position={[-0.45, 0, 0]} rotation={[0, 0, -0.26]}>
            <boxGeometry args={[0.28, 1.75, 0.16]} />
            <meshStandardMaterial color="#d9262e" emissive="#c41920" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0.45, 0, 0]} rotation={[0, 0, 0.26]}>
            <boxGeometry args={[0.28, 1.75, 0.16]} />
            <meshStandardMaterial color="#d9262e" emissive="#c41920" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <boxGeometry args={[1.05, 0.24, 0.16]} />
            <meshStandardMaterial color="#d9262e" emissive="#c41920" emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>

      {/* Low-poly orange Guardians Benatar Ship descending in background sky */}
      <group position={[-2.1, shipY, -6.8]} rotation={[0.14, 0.35, -0.06]} scale={0.78}>
        <mesh castShadow>
          <boxGeometry args={[2.4, 0.85, 3.6]} />
          <meshStandardMaterial color="#e06a26" flatShading roughness={0.55} />
        </mesh>
        {/* Swept orange-and-grey wings */}
        <mesh position={[-2.2, -0.05, -0.2]} rotation={[0, 0.25, -0.12]} castShadow>
          <boxGeometry args={[2.8, 0.22, 1.6]} />
          <meshStandardMaterial color="#c9561c" flatShading roughness={0.6} />
        </mesh>
        <mesh position={[2.2, -0.05, -0.2]} rotation={[0, -0.25, 0.12]} castShadow>
          <boxGeometry args={[2.8, 0.22, 1.6]} />
          <meshStandardMaterial color="#c9561c" flatShading roughness={0.6} />
        </mesh>
        {/* Glowing blue cockpit glass + landing thrusters */}
        <mesh position={[0, 0.25, 1.55]}>
          <boxGeometry args={[1.35, 0.42, 0.8]} />
          <meshStandardMaterial color="#7ce8ff" emissive="#38bdf8" emissiveIntensity={1.1} />
        </mesh>
        {[-0.75, 0.75].map((x, i) => (
          <mesh key={i} position={[x, -0.58, -0.4]}>
            <coneGeometry args={[0.32, 0.95, 6]} />
            <meshBasicMaterial color="#7cf4ff" transparent opacity={0.72} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// Daylight NYC Skyline (mode="sunny") OR Violently Fracturing Earthquake Street (mode="quake")
export const CitySkylineSet: React.FC<{ mode: "sunny" | "quake"; t: number }> = ({ mode, t }) => {
  const isQuake = mode === "quake";

  const buildings = useMemo(
    () => [
      { x: -3.6, z: -5.2, w: 2.0, h: 8.8, col: "#7c94ad" },
      { x: -1.4, z: -9.5, w: 2.3, h: 12.2, col: "#6b849e" },
      { x: 1.6, z: -8.6, w: 2.1, h: 10.6, col: "#859cb3" },
      { x: 3.7, z: -4.8, w: 2.0, h: 8.2, col: "#728ba3" },
      { x: -4.8, z: -13.5, w: 2.6, h: 14.5, col: "#5d748c" },
      { x: 4.9, z: -14.0, w: 2.5, h: 13.8, col: "#627b94" },
      { x: 0.1, z: -16.2, w: 2.8, h: 16.5, col: "#4c6a87" }, // Iconic spire tower
    ],
    []
  );

  return (
    <group>
      {/* Asphalt road + sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 52]} />
        <meshStandardMaterial color={isQuake ? "#43464d" : "#4b525e"} flatShading roughness={0.9} />
      </mesh>

      {/* Road center dashes (sunny) OR Glowing Molten Magma Crack (quake!) */}
      {!isQuake ? (
        Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 3 - i * 2.4]}>
            <planeGeometry args={[0.18, 1.1]} />
            <meshBasicMaterial color="#f5cf47" />
          </mesh>
        ))
      ) : (
        <group>
          {/* Jagged glowing magma street fissure tearing open! */}
          {[
            [0.0, 2.2, 0.25, 0.14],
            [-0.22, 0.2, 0.34, -0.22],
            [0.18, -1.9, 0.42, 0.18],
            [-0.14, -4.4, 0.52, -0.15],
            [0.2, -7.0, 0.65, 0.12],
          ].map(([x, z, w, rot], idx) => (
            <mesh key={idx} rotation={[-Math.PI / 2, 0, rot]} position={[x, 0.03, z]}>
              <planeGeometry args={[w, 2.5]} />
              <meshStandardMaterial
                color="#ff9922"
                emissive="#ff5500"
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
          ))}
          {/* Broken jagged asphalt chunks pushed up along crack */}
          {[-0.85, 0.92, -1.1, 1.05, -0.75, 0.88].map((x, idx) => (
            <mesh
              key={idx}
              position={[x, 0.22, 2.0 - idx * 1.4]}
              rotation={[0.4, idx * 0.9, (idx % 2 === 0 ? 1 : -1) * 0.35]}
              castShadow
            >
              <dodecahedronGeometry args={[0.34, 0]} />
              <meshStandardMaterial color="#3c3f46" flatShading roughness={0.92} />
            </mesh>
          ))}
        </group>
      )}

      {/* Faceted Low-Poly Skyscrapers (tilting & shaking during quake!) */}
      {buildings.map((b, idx) => {
        const tiltZ = isQuake ? Math.sin(t * 24 + idx * 1.7) * 0.045 + (idx % 2 === 0 ? -0.05 : 0.05) : 0;
        return (
          <group key={idx} position={[b.x, b.h / 2, b.z]} rotation={[0, 0, tiltZ]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[b.w, b.h, b.w]} />
              <meshStandardMaterial color={isQuake ? "#5b6470" : b.col} flatShading roughness={0.78} />
            </mesh>
            {/* Lit architectural window strips */}
            {Array.from({ length: 5 }, (_, r) => (
              <mesh key={r} position={[0, -b.h * 0.32 + r * (b.h * 0.16), b.w / 2 + 0.02]}>
                <planeGeometry args={[b.w * 0.74, 0.34]} />
                <meshBasicMaterial color={isQuake ? "#ffd18c" : "#c7ebff"} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};
