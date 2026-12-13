import { useState } from "react";

const SCENES = {
  forest: ["#0f3a28", "#1f6b47", "#0a2a1d"],
  lake: ["#0f3550", "#2b7fa6", "#0b2a40"],
  savannah: ["#6b4a1c", "#d5a943", "#3d2b10"],
  city: ["#101d32", "#3b5a86", "#0a1424"],
};

// Shows the photo; if the file is missing or fails, shows a tidy illustrated scene (never a broken icon).
export default function SmartImage({ src, alt, kind = "forest", className = "", eager = false }) {
  const [failed, setFailed] = useState(!src);
  const [a, b, c] = SCENES[kind] || SCENES.forest;
  if (failed) {
    return (
      <div className={"smart-fallback " + className} role="img" aria-label={alt}
        style={{ background: `linear-gradient(160deg, ${a}, ${b})` }}>
        <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="310" cy="60" r="26" fill="rgba(255,255,255,.18)" />
          <path d="M0 190 L70 110 L130 170 L210 80 L300 175 L360 130 L400 170 V240 H0Z" fill={c} opacity=".55" />
          <path d="M0 220 Q100 170 200 205 T400 195 V240 H0Z" fill={c} opacity=".85" />
        </svg>
      </div>
    );
  }
  return <img className={className} src={src} alt={alt} loading={eager ? "eager" : "lazy"} onError={() => setFailed(true)} />;
}
