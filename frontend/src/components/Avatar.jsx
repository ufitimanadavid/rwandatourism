import { useState } from "react";
import { uploadUrl } from "../services/api.js";

export default function Avatar({ user, size = 36 }) {
  const [bad, setBad] = useState(false);

  const name =
    user?.full_name || user?.sender_name || user?.name || "?";

  const img = user?.profile_image || user?.sender_image;

  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const box = {
    width: size,
    height: size,
    fontSize: size * 0.4,
  };

  if (img && !bad) {
    return (
      <img
        className="avatar"
        style={box}
        src={uploadUrl(img)}
        alt={name}
        onError={() => setBad(true)}
      />
    );
  }

  return (
    <span
      className="avatar avatar-initials"
      style={box}
      aria-label={name}
    >
      {initials}
    </span>
  );
}