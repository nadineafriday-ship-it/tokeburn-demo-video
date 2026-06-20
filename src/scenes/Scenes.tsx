import React from "react";
import { interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, type World } from "../brand/tokens";
import { PhoneFrame, usePhoneEnter } from "../components/PhoneFrame";
import type { Persona } from "../brand/tokens";
import {
  AuditScene as AuditSceneT,
  ConnectScene as ConnectSceneT,
  CtaScene as CtaSceneT,
  LeaderboardScene as LeaderboardSceneT,
  Scene,
  PhoneScene as PhoneSceneT,
  ShareScene as ShareSceneT,
  StatScene as StatSceneT,
  TitleScene as TitleSceneT,
} from "../config/types";
import {
  BURNER,
  EARNER,
  fmtMultiplier,
  fmtTokens,
  fmtUsd,
  PERSONA_DATA,
  PRODUCT,
  type LeaderboardRow,
  type Verdict,
} from "../data/demo-data";
import { MonoNumbers } from "../components/MonoNumbers";
import { Eyebrow, Frame, HeroNumber, Panel, Pill, SceneCaption, useFade, useK, useRise } from "./primitives";

/* Verdict colours (read instantly; stay within the dark-app aesthetic). */
const VERDICT_COLOR: Record<Verdict, string> = {
  Keep: "#b9f5a0",
  Watch: "#ffb27a",
  Cut: "#ff8a8a",
};

/* ------------------------------------------------------------------ */
/* Title / hook                                                       */
/* ------------------------------------------------------------------ */

const TitleScene: React.FC<{ scene: TitleSceneT; world: World }> = ({ scene, world }) => {
  const k = useK();
  const rise = useRise(24);
  const fade = useFade(16);
  const y = interpolate(rise, [0, 1], [26, 0]);
  return (
    <Frame world={world}>
      <div style={{ transform: `translateY(${y}px)`, opacity: fade, maxWidth: 1180 * k }}>
        {scene.eyebrow ? <Eyebrow text={scene.eyebrow} world={world} style={{ marginBottom: 26 * k }} /> : null}
        <div
          style={{
            fontFamily: FONT.sans,
            fontWeight: 600,
            fontSize: 76 * k,
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            color: world.ink,
          }}
        >
          <MonoNumbers sansWeight={600} monoWeight={600}>
            {scene.headline}
          </MonoNumbers>
        </div>
        {scene.sub ? (
          <div style={{ marginTop: 28 * k, fontSize: 32 * k, lineHeight: 1.3, color: world.muted, maxWidth: 900 * k }}>
            <MonoNumbers>{scene.sub}</MonoNumbers>
          </div>
        ) : null}
      </div>
    </Frame>
  );
};

/* ------------------------------------------------------------------ */
/* Stat — the $/Mt reveal, the multiplier moment, teaser numbers       */
/* ------------------------------------------------------------------ */

const StatScene: React.FC<{ scene: StatSceneT; world: World }> = ({ scene, world }) => {
  const k = useK();
  const fade = useFade(16);
  const countUp = scene.countUp ?? typeof scene.value === "number";
  // Teaser-scale: bigger number when there is no sub/pill clutter.
  const size = scene.sub || scene.pill ? 220 : 270;
  return (
    <Frame world={world}>
      <div style={{ opacity: fade }}>
        {scene.eyebrow ? <Eyebrow text={scene.eyebrow} world={world} style={{ marginBottom: 30 * k }} /> : null}
        <HeroNumber
          value={scene.value}
          world={world}
          prefix={scene.prefix}
          unit={scene.unit}
          decimals={scene.decimals}
          countUp={countUp}
          size={size}
        />
        {scene.pill || scene.sub ? (
          <div style={{ marginTop: 44 * k, display: "flex", flexDirection: "column", gap: 24 * k }}>
            {scene.pill ? (
              <div>
                <Pill text={scene.pill} world={world} big />
              </div>
            ) : null}
            {scene.sub ? (
              <div style={{ fontSize: 34 * k, color: world.muted, letterSpacing: "-0.01em", maxWidth: 1000 * k }}>
                <MonoNumbers>{scene.sub}</MonoNumbers>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Frame>
  );
};

/* ------------------------------------------------------------------ */
/* Connect — the five sources light up, then unify                     */
/* ------------------------------------------------------------------ */

const ConnectScene: React.FC<{ scene: ConnectSceneT; world: World; persona: Persona }> = ({
  scene,
  world,
  persona,
}) => {
  const k = useK();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = PERSONA_DATA[persona].platformBreakdown;
  const stepFrames = Math.round(fps * 0.34);

  return (
    <Frame world={world} align="center">
      <div style={{ maxWidth: 1180 * k, width: "100%", alignSelf: "center" }}>
        <Eyebrow text="connect your AI tools" world={world} style={{ marginBottom: 30 * k }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 * k }}>
          {rows.map((row, i) => {
            const appear = spring({ frame: frame - i * stepFrames, fps, config: { damping: 200 }, durationInFrames: 16 });
            const op = interpolate(appear, [0, 1], [0, 1]);
            const x = interpolate(appear, [0, 1], [-30 * k, 0]);
            return (
              <div
                key={row.name}
                style={{
                  opacity: op,
                  transform: `translateX(${x}px)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: `${22 * k}px ${30 * k}px`,
                  borderRadius: 18 * k,
                  background: "rgba(0,0,0,0.28)",
                  border: `${1 * k}px solid ${world.badgeBg}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 20 * k }}>
                  <div style={{ width: 14 * k, height: 14 * k, borderRadius: 999, background: world.accent }} />
                  <span style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 38 * k, color: world.ink }}>
                    {row.name}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: FONT.mono,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    fontSize: 34 * k,
                    color: world.unit,
                  }}
                >
                  {fmtTokens(row.rawTokens)}
                </span>
              </div>
            );
          })}
        </div>
        {scene.totalValue ? (
          <div
            style={{
              marginTop: 34 * k,
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              padding: `0 ${30 * k}px`,
              opacity: interpolate(frame - rows.length * stepFrames, [0, 14], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <Eyebrow text={scene.totalLabel ?? "total"} world={world} />
            <span
              style={{
                fontFamily: FONT.mono,
                fontWeight: 600,
                fontVariantNumeric: "tabular-nums",
                fontSize: 56 * k,
                color: world.accent,
                letterSpacing: "-0.03em",
              }}
            >
              {scene.totalValue}
            </span>
          </div>
        ) : null}
      </div>
      {scene.caption ? <Centered><SceneCaption text={scene.caption} world={world} /></Centered> : null}
    </Frame>
  );
};

/* ------------------------------------------------------------------ */
/* Stack Audit — Keep / Watch / Cut                                    */
/* ------------------------------------------------------------------ */

const AuditScene: React.FC<{ scene: AuditSceneT; world: World; persona: Persona }> = ({
  scene,
  world,
  persona,
}) => {
  const k = useK();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = PERSONA_DATA[persona].audit;

  return (
    <Frame world={world}>
      <div style={{ maxWidth: 1200 * k, width: "100%", alignSelf: "center" }}>
        <Eyebrow text="stack audit · keep / watch / cut" world={world} style={{ marginBottom: 30 * k }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 * k }}>
          {rows.map((row, i) => {
            const appear = spring({ frame: frame - i * Math.round(fps * 0.5), fps, config: { damping: 200 }, durationInFrames: 18 });
            const op = interpolate(appear, [0, 1], [0, 1]);
            const y = interpolate(appear, [0, 1], [22 * k, 0]);
            const vc = VERDICT_COLOR[row.verdict];
            return (
              <div
                key={row.plan}
                style={{
                  opacity: op,
                  transform: `translateY(${y}px)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: `${28 * k}px ${34 * k}px`,
                  borderRadius: 22 * k,
                  background: "rgba(0,0,0,0.30)",
                  border: `${1 * k}px solid ${world.badgeBg}`,
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 8 * k }}>
                  <span style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 38 * k, color: world.ink }}>
                    {row.plan}
                  </span>
                  <span style={{ fontFamily: FONT.sans, fontSize: 26 * k, color: world.muted }}>
                    <MonoNumbers>{`${fmtUsd(row.monthlyFee)}/mo · ${fmtUsd(row.apiEquivalentValue)} of usage`}</MonoNumbers>
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 26 * k }}>
                  <span
                    style={{
                      fontFamily: FONT.mono,
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                      fontSize: 48 * k,
                      color: vc,
                    }}
                  >
                    {fmtMultiplier(row.multiplier)}
                  </span>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10 * k,
                      padding: `${12 * k}px ${22 * k}px`,
                      borderRadius: 999,
                      background: `${vc}1f`,
                      border: `${1.5 * k}px solid ${vc}`,
                    }}
                  >
                    <span style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 28 * k, color: vc }}>
                      {row.verdict}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {scene.caption ? <SceneCaption text={scene.caption} world={world} /> : null}
      </div>
    </Frame>
  );
};

/* ------------------------------------------------------------------ */
/* Leaderboard                                                         */
/* ------------------------------------------------------------------ */

const TIER_COLOR: Record<LeaderboardRow["tier"], string> = {
  Compounder: "#8cb8ff",
  Converter: "#b9f5a0",
  Consumer: "#ffb27a",
};

const LeaderboardScene: React.FC<{ scene: LeaderboardSceneT; world: World; persona: Persona }> = ({
  scene,
  world,
  persona,
}) => {
  const k = useK();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const handle = PERSONA_DATA[persona].handle;
  const baseBoard = scene.board === "volume" ? BURNER.volumeBoard : EARNER.dpmBoard;
  // Highlight the row that matches the active persona's handle.
  const board: LeaderboardRow[] = baseBoard.map((r) => ({ ...r, isCurrentUser: r.handle === handle }));
  const title = scene.title ?? (scene.board === "volume" ? "token volume · last 30 days" : "$/Mt leaderboard");

  return (
    <Frame world={world}>
      <div style={{ maxWidth: 1100 * k, width: "100%", alignSelf: "center" }}>
        <Eyebrow text={title} world={world} style={{ marginBottom: 26 * k }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 * k }}>
          {board.map((row, i) => {
            const appear = interpolate(frame - i * Math.round(fps * 0.12), [0, 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const me = row.isCurrentUser;
            const tc = TIER_COLOR[row.tier];
            return (
              <div
                key={row.handle}
                style={{
                  opacity: appear,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: `${18 * k}px ${28 * k}px`,
                  borderRadius: 16 * k,
                  background: me ? world.badgeBg : "rgba(0,0,0,0.24)",
                  border: `${(me ? 2 : 1) * k}px solid ${me ? world.accent : world.badgeBg}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 22 * k }}>
                  <span
                    style={{
                      fontFamily: FONT.mono,
                      fontWeight: 600,
                      fontSize: 30 * k,
                      color: world.muted,
                      width: 44 * k,
                    }}
                  >
                    {row.rank}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT.sans,
                      fontWeight: me ? 700 : 500,
                      fontSize: 34 * k,
                      color: me ? world.ink : world.ink,
                    }}
                  >
                    {row.handle}
                  </span>
                  <span style={{ width: 10 * k, height: 10 * k, borderRadius: 999, background: tc }} />
                </div>
                <span
                  style={{
                    fontFamily: FONT.mono,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    fontSize: 34 * k,
                    color: me ? world.accent : world.ink,
                  }}
                >
                  {row.value}
                </span>
              </div>
            );
          })}
        </div>
        {scene.caption ? <SceneCaption text={scene.caption} world={world} /> : null}
      </div>
    </Frame>
  );
};

/* ------------------------------------------------------------------ */
/* Live Wrapped share card (built from data, no PNG required)          */
/* ------------------------------------------------------------------ */

const ShareScene: React.FC<{ scene: ShareSceneT; world: World; persona: Persona }> = ({
  scene,
  world,
  persona,
}) => {
  const k = useK();
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, mass: 0.7 } });
  const scale = interpolate(pop, [0, 1], [0.86, 1]);
  const op = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const square = Math.min(width, height) * (width === height ? 1 : 0.82);

  const isEarner = persona === "earner";
  const badge = isEarner ? "CONVERTER" : "COMPOUNDER";
  const kicker = isEarner ? "$/Mt · LAST 30 DAYS" : "SUBSCRIPTION MULTIPLIER · LAST 30 DAYS";
  const hero = isEarner ? `$${EARNER.dpm}` : fmtMultiplier(BURNER.multiplier);
  const heroUnit = isEarner ? "/Mt" : "";
  const support = isEarner
    ? `${fmtUsd(EARNER.mrr)} MRR · ${fmtTokens(EARNER.costWeightedTokens)} tokens`
    : `${fmtUsd(BURNER.totalApiEquiv)} of work on ${fmtUsd(BURNER.totalFees)} of plans · ${fmtTokens(BURNER.rawTokenVolume)} tokens`;
  const hook = isEarner ? "what's your $/Mt?" : "what's your multiplier?";

  // The card uses the persona's own world; share cards are full-bleed tier field.
  const cardK = square / 1080;

  return (
    <Frame world={world} showWordmark={false}>
      <div style={{ alignSelf: "center", display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: square,
            height: square,
            transform: `scale(${scale})`,
            opacity: op,
            borderRadius: width === height ? 0 : 28 * k,
            overflow: "hidden",
            background: world.field,
            boxShadow: width === height ? "none" : "0 40px 120px rgba(0,0,0,0.55)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 80 * cardK,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 40 * cardK, letterSpacing: "-0.03em", color: world.ink }}>
              {PRODUCT.name}
            </span>
            <span
              style={{
                fontFamily: FONT.sans,
                fontWeight: 600,
                fontSize: 26 * cardK,
                letterSpacing: "0.14em",
                color: world.accent,
                padding: `${10 * cardK}px ${20 * cardK}px`,
                borderRadius: 999,
                border: `${1.5 * cardK}px solid ${world.accent}`,
                background: world.badgeBg,
              }}
            >
              {badge}
            </span>
          </div>

          <div>
            <div
              style={{
                fontFamily: FONT.sans,
                fontWeight: 600,
                fontSize: 28 * cardK,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: world.muted,
                marginBottom: 18 * cardK,
              }}
            >
              {kicker}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 * cardK }}>
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontWeight: 600,
                  fontVariantNumeric: "tabular-nums",
                  fontSize: 280 * cardK,
                  lineHeight: 0.86,
                  letterSpacing: "-0.05em",
                  color: world.accent,
                }}
              >
                {hero}
              </span>
              {heroUnit ? (
                <span style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 96 * cardK, color: world.unit }}>
                  {heroUnit}
                </span>
              ) : null}
            </div>
            <div style={{ marginTop: 30 * cardK, fontFamily: FONT.sans, fontSize: 36 * cardK, color: world.ink, opacity: 0.86 }}>
              <MonoNumbers>{support}</MonoNumbers>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 38 * cardK, color: world.ink }}>{hook}</span>
            <span style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 30 * cardK, color: world.accent }}>
              {PRODUCT.domain}
            </span>
          </div>
        </div>
      </div>
      {scene.caption ? <SceneCaption text={scene.caption} world={world} /> : null}
    </Frame>
  );
};

/* ------------------------------------------------------------------ */
/* Phone reel — real product footage inside an iPhone frame            */
/* ------------------------------------------------------------------ */

const PhoneSceneView: React.FC<{ scene: PhoneSceneT; world: World }> = ({ scene, world }) => {
  const k = useK();
  const { fps, height } = useVideoConfig();
  const { op, scale } = usePhoneEnter();
  const aspect = scene.srcAspect ?? 480 / 1040;
  // Fill most of the canvas height, leaving room for eyebrow + caption.
  const screenHeight = Math.min(height * 0.74, 1380 * k);

  return (
    <Frame world={world} align="center">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 * k }}>
        {scene.eyebrow ? (
          <div style={{ opacity: op }}>
            <Eyebrow text={scene.eyebrow} world={world} style={{ textAlign: "center" }} />
          </div>
        ) : null}
        <div style={{ transform: `scale(${scale})`, opacity: op }}>
          <PhoneFrame screenHeight={screenHeight} aspect={aspect}>
            <OffthreadVideo
              src={staticFile(scene.src)}
              startFrom={Math.round((scene.startFromSeconds ?? 0) * fps)}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </PhoneFrame>
        </div>
        {scene.caption ? (
          <div
            style={{
              opacity: op,
              fontFamily: FONT.sans,
              fontWeight: 600,
              fontSize: 44 * k,
              letterSpacing: "-0.02em",
              color: world.ink,
              textAlign: "center",
              maxWidth: 900 * k,
            }}
          >
            <MonoNumbers sansWeight={600} monoWeight={600}>
              {scene.caption}
            </MonoNumbers>
          </div>
        ) : null}
      </div>
    </Frame>
  );
};

/* ------------------------------------------------------------------ */
/* CTA                                                                */
/* ------------------------------------------------------------------ */

const CtaScene: React.FC<{ scene: CtaSceneT; world: World }> = ({ scene, world }) => {
  const k = useK();
  const rise = useRise(24);
  const fade = useFade(16);
  const y = interpolate(rise, [0, 1], [24, 0]);
  const cta = scene.cta ?? PRODUCT.cta;
  const idx = cta.indexOf("→");
  const head = idx === -1 ? cta : cta.slice(0, idx);
  const tail = idx === -1 ? null : cta.slice(idx);
  return (
    <Frame world={world} align="center">
      <div style={{ transform: `translateY(${y}px)`, opacity: fade, alignSelf: "flex-start", maxWidth: 1180 * k }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 78 * k, lineHeight: 1.03, letterSpacing: "-0.03em", color: world.ink }}>
          <MonoNumbers sansWeight={600} monoWeight={600}>
            {scene.headline}
          </MonoNumbers>
        </div>
        {scene.ask ? (
          <div style={{ marginTop: 26 * k, fontSize: 34 * k, color: world.muted, maxWidth: 900 * k }}>
            <MonoNumbers>{scene.ask}</MonoNumbers>
          </div>
        ) : null}
        <div
          style={{
            marginTop: 46 * k,
            display: "inline-flex",
            alignItems: "center",
            padding: `${22 * k}px ${34 * k}px`,
            borderRadius: 999,
            background: world.badgeBg,
            border: `${1.5 * k}px solid ${world.accent}`,
            fontFamily: FONT.sans,
            fontWeight: 500,
            fontSize: 36 * k,
            letterSpacing: "-0.02em",
            color: world.ink,
          }}
        >
          {head}
          {tail ? <span style={{ color: world.accent, fontWeight: 600 }}>{tail}</span> : null}
        </div>
      </div>
    </Frame>
  );
};

/* Small helper for absolutely-centring a caption block within a Frame. */
const Centered: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center" }}>
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

export const SceneRenderer: React.FC<{ scene: Scene; world: World; persona: Persona }> = ({
  scene,
  world,
  persona,
}) => {
  switch (scene.kind) {
    case "title":
      return <TitleScene scene={scene} world={world} />;
    case "stat":
      return <StatScene scene={scene} world={world} />;
    case "connect":
      return <ConnectScene scene={scene} world={world} persona={persona} />;
    case "audit":
      return <AuditScene scene={scene} world={world} persona={persona} />;
    case "leaderboard":
      return <LeaderboardScene scene={scene} world={world} persona={persona} />;
    case "share":
      return <ShareScene scene={scene} world={world} persona={persona} />;
    case "phone":
      return <PhoneSceneView scene={scene} world={world} />;
    case "cta":
      return <CtaScene scene={scene} world={world} />;
    default:
      return null;
  }
};
