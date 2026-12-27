import React from "react";
import { Composition } from "remotion";
import syncData from "./data/sync.json";
import { ThorHeadShortV2 } from "./compositions/ThorHeadShortV2";

export const RemotionRoot: React.FC = () => {
  const fps = syncData.fps || 60;
  const durationInFrames = Math.max(120, Math.round((syncData.durationSeconds || 58.6) * fps));

  return (
    <>
      <Composition
        id="ThorHeadShortV2"
        component={ThorHeadShortV2}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
      />
    </>
  );
};
