import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { MasterDirectorScene } from "../scenes/MasterDirectorScene";
import { OverlayHUD } from "../components/OverlayHUD";

export const ThorHeadShortV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0d14" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        camera={{ fov: 46, near: 0.1, far: 140, position: [0, 1.5, 7.2] }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
          preserveDrawingBuffer: true,
        }}
      >
        <MasterDirectorScene t={t} />
      </ThreeCanvas>

      <OverlayHUD t={t} />

      <Audio src={staticFile("audio/vo.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/sfx_bed.wav")} volume={0.82} />
    </AbsoluteFill>
  );
};
