import React from "react";

// Colossal 3D Faceted Tiamut Head + Crown Fins + 6 Glowing Amber Celestial Eyes
export const TiamutHead3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
  eyeGlow?: number;
}> = ({ position, scale = 1, rotation = [0, 0, 0], eyeGlow = 2.8 }) => (
  <group position={position} scale={scale} rotation={rotation}>
    {/* Faceted metallic bronze-stone Celestial skull */}
    <mesh castShadow receiveShadow scale={[1.15, 1.48, 1.15]}>
      <dodecahedronGeometry args={[1.35, 0]} />
      <meshStandardMaterial color="#8c6d50" flatShading metalness={0.52} roughness={0.48} />
    </mesh>

    {/* Armored Celestial brow ridge & jaw plates */}
    <mesh position={[0, 0.36, 1.08]} rotation={[0.15, 0, 0]} castShadow>
      <boxGeometry args={[2.15, 0.42, 0.55]} />
      <meshStandardMaterial color="#70543c" flatShading metalness={0.58} roughness={0.44} />
    </mesh>
    <mesh position={[0, -0.95, 0.85]} castShadow>
      <boxGeometry args={[1.55, 0.85, 0.95]} />
      <meshStandardMaterial color="#755a41" flatShading metalness={0.5} roughness={0.5} />
    </mesh>

    {/* Iconic 7-fin ribbed Celestial Crown Fan (exact Eternals Tiamut silhouette!) */}
    {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
      <mesh
        key={k}
        position={[k * 0.52, 1.85 - Math.abs(k) * 0.24, -0.15 - Math.abs(k) * 0.14]}
        rotation={[0.08, 0, -k * 0.22]}
        castShadow
      >
        <boxGeometry args={[0.26, 2.35 - Math.abs(k) * 0.22, 0.72]} />
        <meshStandardMaterial color="#a6815b" flatShading metalness={0.6} roughness={0.42} />
      </mesh>
    ))}

    {/* Sculpted metallic cheek fins */}
    {[-1, 1].map((side) => (
      <mesh key={side} position={[side * 1.42, -0.1, 0.1]} rotation={[0, 0, side * 0.18]} castShadow>
        <boxGeometry args={[0.42, 2.05, 1.15]} />
        <meshStandardMaterial color="#6e533c" flatShading metalness={0.52} roughness={0.46} />
      </mesh>
    ))}

    {/* Signature 6 Glowing Amber Celestial Eyes (2x3 cluster, selective bloom!) */}
    {[
      [-0.56, 0.16, 1.38], [0.56, 0.16, 1.38],
      [-0.44, -0.22, 1.42], [0.44, -0.22, 1.42],
      [-0.34, -0.56, 1.36], [0.34, -0.56, 1.36],
    ].map(([x, y, z], idx) => (
      <mesh key={idx} position={[x, y, z]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          color="#fff1b8"
          emissive="#ffaa22"
          emissiveIntensity={eyeGlow}
          toneMapped={false}
        />
      </mesh>
    ))}
  </group>
);

// Colossal 3D Articulated Celestial Hand erupting upward through Earth's ocean
export const TiamutHand3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
}> = ({ position, scale = 1, rotation = [0, 0, 0] }) => {
  const fingerConfigs: Array<{ x: number; h: number; rz: number; rx: number }> = [
    { x: -1.15, h: 2.35, rz: 0.22, rx: 0.14 },
    { x: -0.4, h: 2.95, rz: 0.08, rx: 0.08 },
    { x: 0.35, h: 2.85, rz: -0.06, rx: 0.1 },
    { x: 1.05, h: 2.25, rz: -0.2, rx: 0.16 },
  ];

  return (
    <group position={position} scale={scale} rotation={rotation}>
      {/* Massive faceted wrist & palm block */}
      <mesh position={[0, -0.8, 0]} castShadow>
        <boxGeometry args={[2.75, 2.2, 1.15]} />
        <meshStandardMaterial color="#856649" flatShading metalness={0.5} roughness={0.52} />
      </mesh>
      {/* Glowing golden Celestial energy veins running up palm */}
      <mesh position={[0, -0.5, 0.59]}>
        <boxGeometry args={[0.22, 1.9, 0.06]} />
        <meshStandardMaterial color="#ffd978" emissive="#ff9c24" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>

      {/* 4 Jointed Faceted Fingers */}
      {fingerConfigs.map((f, idx) => (
        <group key={idx} position={[f.x, 0.35, 0]} rotation={[f.rx, 0, f.rz]}>
          <mesh position={[0, f.h * 0.32, 0]} castShadow>
            <boxGeometry args={[0.52, f.h * 0.62, 0.56]} />
            <meshStandardMaterial color="#967454" flatShading metalness={0.52} roughness={0.48} />
          </mesh>
          {/* Upper curled finger segment */}
          <mesh position={[0, f.h * 0.78, 0.22]} rotation={[0.38, 0, 0]} castShadow>
            <boxGeometry args={[0.44, f.h * 0.48, 0.48]} />
            <meshStandardMaterial color="#a88360" flatShading metalness={0.54} roughness={0.46} />
          </mesh>
        </group>
      ))}

      {/* Opposable Thumb */}
      <group position={[-1.65, -0.35, 0.35]} rotation={[0.25, 0.3, 0.68]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.58, 1.75, 0.58]} />
          <meshStandardMaterial color="#947252" flatShading metalness={0.52} roughness={0.48} />
        </mesh>
      </group>
    </group>
  );
};
