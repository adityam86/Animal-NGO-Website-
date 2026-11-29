"use client";

import { useState } from "react";
import Image from "next/image";
import { shouldBypassImageOptimization } from "@/lib/image-url";

type BeforeAfterSliderProps = {
  beforeImage: string;
  afterImage: string;
  animalName?: string;
  beforeLabel?: string;
  afterLabel?: string;
  aspectRatio?: string;
};

export default function BeforeAfterSlider({
  beforeImage,
  afterImage,
  animalName = "Rescued animal",
  beforeLabel = "Day-1 Intake",
  afterLabel = "Recovered Today",
  aspectRatio = "16 / 10",
}: BeforeAfterSliderProps) {
  const [percent, setPercent] = useState(50);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio,
          borderRadius: "var(--radius-xl)",
          overflow: "hidden",
          border: "1.5px solid var(--cream-200)",
          boxShadow: "var(--shadow-md)",
          background: "#0E1C16",
          userSelect: "none",
        }}
      >
        {/* After / Recovery Layer (full right-to-left base) */}
        <Image
          src={afterImage}
          alt={`${animalName} after medical recovery`}
          fill
          unoptimized={shouldBypassImageOptimization(afterImage)}
          style={{ objectFit: "cover" }}
          sizes="(max-width: 768px) 100vw, 760px"
        />

        {/* Before / Day-1 Layer clipped to slider width */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `inset(0 ${100 - percent}% 0 0)`,
          }}
        >
          <Image
            src={beforeImage}
            alt={`${animalName} on Day-1 rescue intake`}
            fill
            unoptimized={shouldBypassImageOptimization(beforeImage)}
            style={{ objectFit: "cover" }}
            sizes="(max-width: 768px) 100vw, 760px"
          />
        </div>

        {/* Vertical divider handle */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${percent}%`,
            width: 3,
            background: "#FFFFFF",
            transform: "translateX(-50%)",
            boxShadow: "0 0 12px rgba(0,0,0,0.45)",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "#183627",
              border: "2.5px solid #FFFFFF",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.78rem",
              fontWeight: 800,
              boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
            }}
          >
            ⇄
          </div>
        </div>

        {/* Corner labels */}
        <span
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            background: "rgba(184, 50, 50, 0.9)",
            color: "white",
            fontSize: "0.72rem",
            fontWeight: 700,
            padding: "0.25rem 0.65rem",
            borderRadius: "var(--radius-full)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {beforeLabel}
        </span>
        <span
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            background: "rgba(24, 54, 39, 0.92)",
            color: "white",
            fontSize: "0.72rem",
            fontWeight: 700,
            padding: "0.25rem 0.65rem",
            borderRadius: "var(--radius-full)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {afterLabel}
        </span>
      </div>

      <input
        type="range"
        min={5}
        max={95}
        value={percent}
        onChange={(e) => setPercent(Number(e.target.value))}
        aria-label={`Slide to compare ${animalName} Day-1 rescue and recovery photos`}
        style={{ width: "100%", accentColor: "var(--green-700)", cursor: "ew-resize" }}
      />
    </div>
  );
}
