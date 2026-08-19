"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Card } from "@/types";
import { RARITY_HEX } from "@/lib/design/rarity";
import { useMoney } from "@/lib/use-money";

/** Renders a 1080×1350 share image on a canvas — the acquisition loop. */
export function ShareCardGenerator({
  card,
  username,
}: {
  card: Card;
  username: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canShare, setCanShare] = useState(false);
  const money = useMoney();

  const draw = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = 1080;
    const H = 1350;

    const css = getComputedStyle(document.documentElement);
    const token = (name: string, fallback: string) =>
      css.getPropertyValue(name).trim() || fallback;

    const page = token("--bg-page", "#0a0a0a");
    const surfaceAlt = token("--bg-surface-alt", "#161616");
    const textPrimary = token("--text-primary", "#ffffff");
    const textSecondary = token("--text-secondary", "#a3a3a0");
    const live = token("--live", "#f5482b");
    const onAccent = token("--accent-text-on", "#ffffff");
    const surface = token("--bg-surface", "#111111");

    const bg = ctx.createRadialGradient(W / 2, H * 0.4, 80, W / 2, H * 0.4, 900);
    bg.addColorStop(0, surfaceAlt);
    bg.addColorStop(1, page);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const rarityHex: Record<Card["rarity"], string> = {
      common: token("--rarity-common", RARITY_HEX.common),
      uncommon: token("--rarity-uncommon", RARITY_HEX.uncommon),
      rare: token("--rarity-rare", RARITY_HEX.rare),
      ultra: token("--rarity-ultra", RARITY_HEX.ultra),
      chase: token("--rarity-chase", RARITY_HEX.chase),
    };
    const glowColor = rarityHex[card.rarity];
    const glow = ctx.createRadialGradient(W / 2, 620, 60, W / 2, 620, 520);
    glow.addColorStop(0, `${glowColor}66`);
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const slabW = 520;
    const slabH = 700;
    const sx = (W - slabW) / 2;
    const sy = 260;
    ctx.fillStyle = surface;
    ctx.beginPath();
    ctx.roundRect(sx, sy, slabW, slabH, 28);
    ctx.fill();
    ctx.strokeStyle = token("--border-hairline", "#242424");
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = surfaceAlt;
    ctx.beginPath();
    ctx.roundRect(sx + 18, sy + 18, slabW - 36, 108, 10);
    ctx.fill();
    ctx.fillStyle = textPrimary;
    ctx.font = "bold 34px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(card.name.toUpperCase().slice(0, 26), sx + 38, sy + 64);
    ctx.fillStyle = textPrimary;
    ctx.font = "bold 32px ui-monospace, monospace";
    ctx.fillText(`${card.gradeCompany} ${card.grade}`, sx + 38, sy + 106);

    const artX = sx + 18;
    const artY = sy + 140;
    const artW = slabW - 36;
    const artH = slabH - 158;

    let drewArt = false;
    if (card.imageUrl) {
      try {
        const img = await loadImage(card.imageUrl);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(artX, artY, artW, artH, 10);
        ctx.clip();
        // cover-fit
        const scale = Math.max(artW / img.width, artH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, artX + (artW - dw) / 2, artY + (artH - dh) / 2, dw, dh);
        ctx.restore();
        drewArt = true;
      } catch {
        /* fall through to gradient placeholder */
      }
    }

    if (!drewArt) {
      const art = ctx.createLinearGradient(sx, sy + 140, sx + slabW, sy + slabH);
      art.addColorStop(0, card.gradientFrom);
      art.addColorStop(1, card.gradientTo);
      ctx.fillStyle = art;
      ctx.beginPath();
      ctx.roundRect(artX, artY, artW, artH, 10);
      ctx.fill();

      const cx = W / 2;
      const cy = artY + artH / 2;
      const r = 86;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = onAccent;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, 0);
      ctx.fillStyle = live;
      ctx.fill();
      ctx.fillStyle = page;
      ctx.fillRect(cx - r, cy - 7, r * 2, 14);
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.fillStyle = onAccent;
      ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = textPrimary;
    ctx.font = "800 64px system-ui, sans-serif";
    ctx.fillText("PULLED ON CATCHA", W / 2, 150);
    ctx.fillStyle = textSecondary;
    ctx.font = "600 34px system-ui, sans-serif";
    ctx.fillText(`@${username}`, W / 2, 205);

    ctx.fillStyle = textPrimary;
    ctx.font = "bold 72px ui-monospace, monospace";
    ctx.fillText(money(card.estimatedValueGBP), W / 2, sy + slabH + 110);
    ctx.fillStyle = textSecondary;
    ctx.font = "600 28px system-ui, sans-serif";
    ctx.fillText("ESTIMATED VALUE · CATCHA.APP", W / 2, sy + slabH + 160);
  }, [card, username, money]);

  useEffect(() => {
    void draw();
    setCanShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
  }, [draw]);

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const a = document.createElement("a");
      a.download = `catcha-pull-${card.name.toLowerCase().replace(/\s+/g, "-")}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    } catch {
      /* canvas may be tainted if CORS blocked the art */
    }
  }

  async function share() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], "catcha-pull.png", { type: "image/png" });
        try {
          await navigator.share({
            title: "My Catcha pull",
            text: `I just pulled ${card.name} (${card.gradeCompany} ${card.grade}) on Catcha!`,
            files: [file],
          });
        } catch {
          /* user cancelled */
        }
      });
    } catch {
      /* tainted canvas */
    }
  }

  return (
    <div className="space-y-4">
      <canvas
        ref={canvasRef}
        width={1080}
        height={1350}
        className="w-full max-w-72 rounded-xl border border-hairline"
        aria-label={`Share image for ${card.name}`}
      />
      <div className="flex gap-3">
        <button
          onClick={download}
          className="flex-1 rounded-xl border border-hairline px-4 py-2.5 text-sm font-bold hover:bg-surface-alt"
        >
          Download image
        </button>
        {canShare && (
          <button
            onClick={share}
            className="flex-1 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-accent-text-on"
          >
            Share
          </button>
        )}
      </div>
    </div>
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load card art"));
    img.src = src;
  });
}
