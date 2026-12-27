import React, { useMemo } from "react";
import * as THREE from "three";

interface ExtrudedSlabProps {
  texture: THREE.Texture;
  width: number;
  height: number;
  depth?: number;
  edgeColor?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
}

export const ExtrudedSlab: React.FC<ExtrudedSlabProps> = ({
  texture,
  width,
  height,
  depth = 0.08,
  edgeColor = "#201b29",
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
}) => {
  const layers = useMemo(() => [1, 2, 3, 4], []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {layers.map((i) => (
        <mesh
          key={i}
          position={[0, 0, -(i / layers.length) * depth]}
          castShadow={i === layers.length}
        >
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial
            map={texture}
            color={edgeColor}
            alphaTest={0.45}
            roughness={0.82}
            metalness={0.14}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      <mesh castShadow receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          alphaTest={0.45}
          roughness={0.74}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

// Crisp soft dark oval contact shadow directly beneath every 2.5D puppet's feet (crucial for 3D grounding!)
export const GroundShadow: React.FC<{ radius?: number; opacity?: number; y?: number }> = ({
  radius = 0.62,
  opacity = 0.44,
  y = 0.025,
}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
    <circleGeometry args={[radius, 20]} />
    <meshBasicMaterial color="#0b0d12" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);
