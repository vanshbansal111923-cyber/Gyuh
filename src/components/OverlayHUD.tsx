import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import syncData from "../data/sync.json";

const { fontFamily } = loadFont("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});

export const OverlayHUD: React.FC<{ t: number }> = ({ t }) => {
  const { shots, subtitles } = syncData;
  const activeSub = subtitles.find((sub) => t >= sub.start && t <= sub.end);

  // Shot 1 minimal location stamp: WAKANDA (fades out cleanly)
  const wakandaOp = Math.min(
    interpolate(t, [0.15, 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(t, [2.0, 2.35], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );

  // Shot 2 Target Reticle shifting from Thanos's chest UP to his HEAD!
  const showReticle = t >= shots.s02_target_head && t < shots.s03_stormbreaker_beam;
  const retP = showReticle
    ? interpolate(t, [shots.s02_target_head + 0.35, shots.s02_target_head + 1.15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const retY = interpolate(retP, [0, 1], [1080, 740]);

  // Shot 10 Floating Timeline Graphic: 2018 -> 2019 • NO BLIP
  const showNoBlip = t >= shots.s10_nyc_no_blip + 0.15 && t < shots.s11_space_problem - 0.15;

  // Shot 17 Rapid 14,000,605 Futures Counter
  const showCounter = t >= shots.s17_14_million && t < shots.s18_vision_portal;
  const countP = showCounter
    ? interpolate(t, [shots.s17_14_million, shots.s18_vision_portal - 0.45], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const futuresCount = Math.min(14000605, Math.floor(Math.pow(countP, 1.35) * 14000605));

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily }}>
      {/* Top-Left Minimal Location Title ("WAKANDA") */}
      {wakandaOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 168,
            left: 72,
            opacity: wakandaOp,
            color: "#ffffff",
            textShadow: "0 4px 16px rgba(0,0,0,0.65)",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "0.18em", opacity: 0.9 }}>
            INFINITY WAR
          </div>
          <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: "0.06em" }}>WAKANDA</div>
        </div>
      )}

      {/* Shot 2 Shifting Target Reticle (Chest -> HEAD!) */}
      {showReticle && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: retY,
            transform: "translate(-50%, -50%)",
            width: 210,
            height: 210,
            borderRadius: "50%",
            border: `7px dashed ${retP > 0.7 ? "#47f0ff" : "#ff5252"}`,
            boxShadow: `0 0 28px ${retP > 0.7 ? "rgba(71,240,255,0.8)" : "rgba(255,82,82,0.75)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: retP > 0.7 ? "#47f0ff" : "#ff5252",
            }}
          />
        </div>
      )}

      {/* Shot 10 Floating Timeline Banner (2018 -> 2019 • NO BLIP) */}
      {showNoBlip && (
        <div
          style={{
            position: "absolute",
            top: 235,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "rgba(14, 24, 42, 0.86)",
              border: "3px solid #60d5ff",
              borderRadius: 16,
              padding: "16px 40px",
              color: "#ffffff",
              fontSize: 40,
              fontWeight: 900,
              letterSpacing: "0.1em",
              boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
            }}
          >
            2018 → 2019 &nbsp;•&nbsp; <span style={{ color: "#4ade80" }}>NO BLIP</span>
          </div>
        </div>
      )}

      {/* Shot 17 Doctor Strange 14,000,605 Futures HUD */}
      {showCounter && (
        <div
          style={{
            position: "absolute",
            top: 215,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "rgba(20, 12, 8, 0.84)",
              border: "3px solid #ff9d2e",
              padding: "12px 38px",
              clipPath:
                "polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)",
              color: "#ffe4b5",
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: "0.08em",
              fontVariantNumeric: "tabular-nums",
              boxShadow: "0 0 28px rgba(255, 146, 36, 0.55)",
            }}
          >
            {futuresCount.toLocaleString("en-US")}
          </div>
          <div
            style={{
              marginTop: 8,
              color: "#ffd194",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.22em",
              textShadow: "0 2px 8px rgba(0,0,0,0.8)",
            }}
          >
            POSSIBLE FUTURES
          </div>
        </div>
      )}

      {/* Lower-Third Lowercase White Stroked Subtitles (exact reference spec!) */}
      {activeSub && (
        <div
          style={{
            position: "absolute",
            top: "72.8%",
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <span
            style={{
              color: "#ffffff",
              fontSize: 72,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.015em",
              WebkitTextStroke: "16px #07080c",
              paintOrder: "stroke fill",
              filter: "drop-shadow(0px 7px 14px rgba(0,0,0,0.78))",
            }}
          >
            {activeSub.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
