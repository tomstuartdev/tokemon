"use client";

import { cn } from "@/lib/utils";

function hashHue(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h % 360;
}

function initials(username: string): string {
  const parts = username.replace(/[^a-zA-Z0-9 ]/g, " ").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return username.slice(0, 2).toUpperCase() || "U";
}

export function UserAvatar({
  username,
  avatarUrl,
  className,
  size = "sm",
}: {
  username: string;
  avatarUrl?: string;
  className?: string;
  size?: "sm" | "lg";
}) {
  const hue = hashHue(username);
  return (
    <span
      className={cn("asb-avatar", size === "lg" && "asb-avatar-lg", className)}
      style={
        avatarUrl
          ? undefined
          : {
              background: `linear-gradient(145deg, hsl(${hue} 62% 42%), hsl(${(hue + 40) % 360} 70% 28%))`,
            }
      }
      aria-hidden
    >
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" />
      ) : (
        initials(username)
      )}
    </span>
  );
}
