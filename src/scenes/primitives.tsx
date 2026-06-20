import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { APP_VIGNETTE, FONT, type World } from "../brand/tokens";
import { Wordmark } from "../components/Wordmark";

/**
 * Shared scene primitives. Every deliverable (demo, onboarding, snippets,
 * teasers) is assembled from these, so the look, motion and brand are
 * identical across all formats. Built once, reused everywhere.
 */

/** Scale factor: 1.0 on the short edge (1080), so type sizes match across
 * 16:9, 9:16 and 1:1. Capped so 16:9 does not balloon. */
export function useK(): number {
  const { width, height } = useVideoConfig();
  return Math.min(width, height) / 1080;
}

/** Standard ease-in for content entrances (0..1 over `dur` frames). */
export function useRise(dur = 22, delay = 0) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 200 }, durationInFrames: dur });
}

/** Fade in over `dur` frames after `delay`. */
export function useFade(dur = 14, delay = 0) {
  const frame = useCurrentFrame();
  return interpolate(frame, [delay, delay + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** The full-bleed tier world + vignette, with content centred and padded. */
export const Frame: React.FC<{
  world: World;
  children: React.ReactNode;
  showWordmark?: boolean;
  align?: "center" | "flex-start";
}> = ({ world, children, showWordmark = true, align = "center" }) => {
  const k = useK();
  const fade = useFade(16);
  return (
    <AbsoluteFill style={{ background: world.field }}>
      <AbsoluteFill style={{ background: APP_VIGNETTE }} />
      <AbsoluteFill
        style={{
          padding: 84 * k,
          display: "flex",
          flexDirection: "column",
          justifyContent: align === "center" ? "center" : "flex-start",
          alignItems: "stretch",
        }}
      >
        {showWordmark ? (
          <div style={{ position: "absolute", top: 56 * k, left: 84 * k, opacity: fade }}>
            <Wordmark world={world} size={30 * k} />
          </div>
        ) : null}
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Tracked-caps eyebrow label. */
export const Eyebrow: React.FC<{ text: string; world: World; style?: React.CSSProperties }> = ({
  text,
  world,
  style,
}) => {
  const k = useK();
  return (
    <div
      style={{
        fontFamily: FONT.sans,
        fontWeight: 600,
        fontSize: 22 * k,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: world.muted,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** A rounded accent pill (verdict / tier badge). */
export const Pill: React.FC<{ text: string; world: World; big?: boolean }> = ({
  text,
  world,
  big,
}) => {
  const k = useK();
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12 * k,
        padding: `${(big ? 16 : 12) * k}px ${(big ? 28 : 22) * k}px`,
        borderRadius: 999,
        background: world.badgeBg,
        border: `${1.5 * k}px solid ${world.accent}`,
      }}
    >
      <div style={{ width: 11 * k, height: 11 * k, borderRadius: 999, background: world.accent }} />
      <span
        style={{
          fontFamily: FONT.sans,
          fontWeight: 600,
          fontSize: (big ? 30 : 24) * k,
          letterSpacing: "0.02em",
          color: world.ink,
        }}
      >
        {text}
      </span>
    </div>
  );
};

/** A soft rounded panel for grouped rows. */
export const Panel: React.FC<{ world: World; children: React.ReactNode; style?: React.CSSProperties }> = ({
  world,
  children,
  style,
}) => {
  const k = useK();
  return (
    <div
      style={{
        background: "rgba(0,0,0,0.28)",
        border: `${1 * k}px solid ${world.badgeBg}`,
        borderRadius: 24 * k,
        padding: 28 * k,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Animated count-up number in Geist Mono. Eases from 0 to `value` across the
 * scene. Strings render as-is (no count). Renders prefix + number + unit.
 */
export const HeroNumber: React.FC<{
  value: number | string;
  world: World;
  prefix?: string;
  unit?: string;
  decimals?: number;
  countUp?: boolean;
  size?: number;
}> = ({ value, world, prefix, unit, decimals = 0, countUp = true, size = 220 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = useK();

  const pop = spring({ frame: frame - 6, fps, config: { damping: 16, mass: 0.7 } });
  const scale = interpolate(pop, [0, 1], [0.9, 1]);

  let display: string;
  if (typeof value === "number") {
    const prog = countUp
      ? spring({ frame, fps, config: { damping: 200, mass: 1 }, durationInFrames: Math.round(fps * 1.1) })
      : 1;
    const n = value * prog;
    display = n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  } else {
    display = value;
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 12 * k,
        transform: `scale(${scale})`,
        transformOrigin: "left center",
        fontFamily: FONT.mono,
        fontWeight: 600,
        fontVariantNumeric: "tabular-nums",
        fontFeatureSettings: '"tnum" 1',
        color: world.accent,
        lineHeight: 0.9,
        letterSpacing: "-0.04em",
      }}
    >
      {prefix ? <span style={{ fontSize: size * 0.62 * k }}>{prefix}</span> : null}
      <span style={{ fontSize: size * k }}>{display}</span>
      {unit ? (
        <span style={{ fontSize: size * 0.34 * k, color: world.unit, fontWeight: 500 }}>{unit}</span>
      ) : null}
    </div>
  );
};

/** Centred lower caption with accent rule (reusable across scene types). */
export const SceneCaption: React.FC<{ text: string; world: World }> = ({ text, world }) => {
  const k = useK();
  const rise = useRise(20);
  const fade = useFade(14);
  const y = interpolate(rise, [0, 1], [18, 0]);
  return (
    <div
      style={{
        marginTop: 40 * k,
        transform: `translateY(${y}px)`,
        opacity: fade,
        display: "flex",
        alignItems: "center",
        gap: 16 * k,
      }}
    >
      <div style={{ width: 6 * k, height: 34 * k, borderRadius: 3 * k, background: world.accent }} />
      <span
        style={{
          fontFamily: FONT.sans,
          fontWeight: 500,
          fontSize: 32 * k,
          letterSpacing: "-0.02em",
          color: world.ink,
        }}
      >
        {text}
      </span>
    </div>
  );
};
