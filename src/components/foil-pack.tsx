import type { CSSProperties } from "react";
import type { PackUniverse } from "@/types";
import { PokeballMark } from "./icons";
import { UniverseBrandIcon } from "./universe-brand-icon";
import "./foil-pack.css";

type Props = {
  name: string;
  className?: string;
  /** Optional CSS color override for seal / title accent */
  accent?: string;
  /** Full-bleed sealed pack cover when available */
  coverImageUrl?: string;
  universe?: PackUniverse;
};

/** Metallic sealed pack — cover art or procedural foil body. */
export function FoilPack({
  name,
  className = "",
  accent,
  coverImageUrl,
  universe,
}: Props) {
  const style = accent
    ? ({ "--accent": accent } as CSSProperties)
    : undefined;

  if (coverImageUrl) {
    return (
      <div
        className={`foil-pack foil-pack--cover ${className}`}
        style={style}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverImageUrl}
          alt={`${name} pack`}
          className="foil-pack__cover-img"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className={`foil-pack ${className}`} style={style}>
      <div className="foil-pack__seal foil-pack__seal--top" aria-hidden />
      <div className="foil-pack__body">
        <span className="foil-pack__eyebrow">Catcha · Graded</span>
        {universe ? (
          <UniverseBrandIcon universe={universe} className="foil-pack__mark" />
        ) : (
          <PokeballMark className="foil-pack__mark" />
        )}
        <span className="foil-pack__title">{name}</span>
      </div>
      <div className="foil-pack__seal foil-pack__seal--bottom" aria-hidden />
    </div>
  );
}
