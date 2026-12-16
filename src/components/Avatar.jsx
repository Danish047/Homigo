import { useState } from "react";
import { mediaUrl } from "../api/client";

const SIZES = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-20 w-20 text-2xl" };

function initials(user) {
  const n = (user?.full_name || `${user?.first_name || ""} ${user?.last_name || ""}`).trim();
  if (!n) return "?";
  const parts = n.split(/\s+/);
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Profile photo, or the user's initials when there is no photo (or it fails to load). */
export default function Avatar({ user, size = "sm", className = "" }) {
  const src = mediaUrl(user?.avatar);
  const [broken, setBroken] = useState(null);
  const cls = `${SIZES[size] || SIZES.sm} shrink-0 rounded-full ${className}`;
  if (src && broken !== src) {
    return <img src={src} alt="" className={`${cls} object-cover ring-1 ring-slate-200`} onError={() => setBroken(src)} referrerPolicy="no-referrer" />;
  }
  return <span className={`${cls} flex items-center justify-center bg-brand-100 font-semibold text-brand-700`} aria-hidden="true">{initials(user)}</span>;
}
