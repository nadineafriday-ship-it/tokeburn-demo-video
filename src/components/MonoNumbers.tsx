import React from "react";
import { FONT } from "../brand/tokens";

/**
 * Renders text with every numeric token in Geist Mono (tabular, 600, no glow)
 * and everything else in Geist sans. This enforces the brand rule —
 * "Geist Mono for all numbers" — across captions, intro and outro copy without
 * hand-marking each figure. A token is treated as numeric if it contains a
 * digit (so "$157.7K", "2.4×", "1,234", "+38%" all become mono).
 */
export const MonoNumbers: React.FC<{
  children: string;
  /** Weight for the sans (non-number) text. */
  sansWeight?: number;
  /** Weight for the mono (number) text. */
  monoWeight?: number;
  style?: React.CSSProperties;
}> = ({ children, sansWeight = 500, monoWeight = 600, style }) => {
  const tokens = children.split(/(\s+)/);
  return (
    <span style={style}>
      {tokens.map((tok, i) => {
        if (/\d/.test(tok)) {
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT.mono,
                fontWeight: monoWeight,
                fontVariantNumeric: "tabular-nums",
                fontFeatureSettings: '"tnum" 1',
                letterSpacing: "-0.01em",
              }}
            >
              {tok}
            </span>
          );
        }
        return (
          <span key={i} style={{ fontFamily: FONT.sans, fontWeight: sansWeight }}>
            {tok}
          </span>
        );
      })}
    </span>
  );
};
