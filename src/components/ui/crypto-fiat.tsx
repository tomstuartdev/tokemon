"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpDown } from "lucide-react";
import { useReducedMotion } from "@/lib/design/motion";
import { money } from "@/lib/format";
import {
  convertFromUsd,
  convertToUsd,
  CURRENCIES,
  useCurrency,
  type CurrencyCode,
} from "@/lib/store/currency";
import { cn } from "@/lib/utils";

/**
 * Mock Catcha unit — not a chain asset.
 * 1 CAHA = $1 USD (catalogue unit). Display fiat follows session currency.
 */
export const CAHA_SYMBOL = "CAHA";
export const CAHA_PRICE_USD = 1;

const EASE = [0.16, 1, 0.3, 1] as const;
const ACCENT = "var(--accent, #7b5cfc)";
const TEXT = "currentColor";
const TEXT_MUTED = "color-mix(in srgb, currentColor 55%, transparent)";

function fiatSymbol(currency: CurrencyCode): string {
  return CURRENCIES.find((c) => c.code === currency)?.symbol ?? "$";
}

function formatFiatDigits(n: number): string {
  if (!Number.isFinite(n)) return "";
  const rounded = Math.round(n * 100) / 100;
  if (rounded === 0) return "0";
  return rounded.toFixed(2).replace(/\.?0+$/, "");
}

function formatUnitDigits(n: number): string {
  if (!Number.isFinite(n)) return "";
  if (n === 0) return "0";
  return n.toFixed(6).replace(/\.?0+$/, "");
}

function unitsToFiat(
  unitsRaw: string,
  currency: CurrencyCode,
  priceUsd: number,
): string {
  if (!unitsRaw) return "";
  const units = parseFloat(unitsRaw);
  if (!Number.isFinite(units)) return "";
  return formatFiatDigits(convertFromUsd(units * priceUsd, currency));
}

function fiatToUnits(
  fiatRaw: string,
  currency: CurrencyCode,
  priceUsd: number,
): string {
  if (!fiatRaw || priceUsd === 0) return "";
  const fiat = parseFloat(fiatRaw);
  if (!Number.isFinite(fiat)) return "";
  return formatUnitDigits(convertToUsd(fiat, currency) / priceUsd);
}

function sameAmount(a: string, b: string): boolean {
  if (a === b) return true;
  if (!a && !b) return true;
  const na = parseFloat(a);
  const nb = parseFloat(b);
  if (!Number.isFinite(na) && !Number.isFinite(nb)) return true;
  if (!Number.isFinite(na) || !Number.isFinite(nb)) return false;
  return Math.abs(na - nb) < 1e-6;
}

/** Number Pop-In — digits that change blur + pop; tabular-nums keeps columns still. */
function Digits({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="inline-flex tabular-nums">
      <AnimatePresence mode="popLayout">
        {text.split("").map((ch, i) => (
          <motion.span
            key={`${i}-${ch}`}
            layout
            initial={
              reduced
                ? false
                : { opacity: 0, y: 7, scale: 0.5, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: -7, scale: 0.5, filter: "blur(4px)" }
            }
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 0.34, ease: EASE, delay: 0.02 * i }
            }
            className="inline-block"
            style={{ whiteSpace: "pre" }}
          >
            {ch}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}

export interface CryptoFiatProps {
  symbol?: string;
  /** USD price of one unit. Default 1 (1 CAHA = $1). */
  priceUsd?: number;
  /**
   * Fiat amount in the session display currency (digits only, no symbol).
   * Always the value Deposit/Withdraw should submit.
   */
  value?: string;
  onAmountChange?: (fiatAmount: string) => void;
  /** Uncontrolled initial fiat amount. Ignored when `value` is set. */
  defaultAmount?: string;
  id?: string;
  className?: string;
  /** Trailing control on the amount row (e.g. Max). */
  accessory?: ReactNode;
}

const sizeFor = (len: number) =>
  len >= 27 ? 14 : len >= 22 ? 18 : len >= 14 ? 22 : len >= 10 ? 27 : 46;

export function CryptoFiat({
  symbol = CAHA_SYMBOL,
  priceUsd = CAHA_PRICE_USD,
  value: valueProp,
  onAmountChange,
  defaultAmount = "",
  id,
  className,
  accessory,
}: CryptoFiatProps) {
  const currency = useCurrency((s) => s.currency);
  const hydrate = useCurrency((s) => s.hydrate);
  const [isFiat, setIsFiat] = useState(true);
  const [raw, setRaw] = useState(valueProp ?? defaultAmount);
  const inputRef = useRef<HTMLInputElement>(null);
  const prefix = fiatSymbol(currency);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (valueProp === undefined) return;
    const expected = isFiat
      ? raw
      : unitsToFiat(raw, currency, priceUsd);
    if (sameAmount(valueProp, expected)) return;
    setRaw(
      isFiat ? valueProp : fiatToUnits(valueProp, currency, priceUsd),
    );
  }, [valueProp, isFiat, currency, priceUsd, raw]);

  function emitFiat(nextRaw: string, editingFiat: boolean) {
    onAmountChange?.(
      editingFiat ? nextRaw : unitsToFiat(nextRaw, currency, priceUsd),
    );
  }

  const n = parseFloat(raw) || 0;
  const counter = useMemo(
    () =>
      isFiat
        ? `${(priceUsd === 0
            ? 0
            : convertToUsd(n, currency) / priceUsd
          ).toLocaleString("en-US", { maximumFractionDigits: 6 })} ${symbol}`
        : money(n * priceUsd, { currency, decimals: 2 }),
    [isFiat, n, priceUsd, symbol, currency],
  );

  const display = isFiat ? (raw ? `${prefix}${raw}` : "") : raw;
  const fontSize = sizeFor(display.length);

  return (
    <div className={cn("flex w-full flex-col items-center gap-1", className)}>
      <div className="relative flex w-full items-center justify-center">
        <div
          className={cn(
            "flex min-w-0 cursor-text items-center justify-center overflow-hidden",
            accessory && "px-14",
          )}
          onMouseDown={(e) => {
            if (e.target !== inputRef.current) {
              e.preventDefault();
              inputRef.current?.focus();
            }
          }}
        >
          <div className="relative min-w-0">
            <span
              aria-hidden
              className="invisible block whitespace-pre font-normal"
              style={{ fontSize, lineHeight: 1.15 }}
            >
              {display || (isFiat ? `${prefix}0` : `0 ${symbol}`)}
            </span>
            <input
              ref={inputRef}
              id={id}
              value={display}
              onChange={(e) => {
                const v = e.target.value.replace(/^[^\d.]*/u, "");
                if (!/^\d*\.?\d*$/.test(v)) return;
                setRaw(v);
                emitFiat(v, isFiat);
              }}
              placeholder={isFiat ? `${prefix}0` : `0 ${symbol}`}
              inputMode="decimal"
              autoComplete="off"
              className="absolute inset-0 w-full bg-transparent text-center font-normal outline-none placeholder:opacity-100"
              style={{
                fontSize,
                lineHeight: 1.15,
                color: raw ? TEXT : TEXT_MUTED,
                caretColor: ACCENT,
              }}
            />
          </div>
          {!isFiat && raw ? (
            <span
              className="pointer-events-none shrink-0 pl-2 text-[16px]"
              style={{ color: TEXT_MUTED }}
            >
              {symbol}
            </span>
          ) : null}
        </div>
        {accessory ? (
          <div className="absolute right-0 top-1/2 -translate-y-1/2">
            {accessory}
          </div>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => {
          setIsFiat((f) => !f);
          setRaw((r) => {
            if (!r) return "";
            return isFiat
              ? fiatToUnits(r, currency, priceUsd)
              : unitsToFiat(r, currency, priceUsd);
          });
        }}
        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-white/10"
        style={{ color: TEXT_MUTED }}
        aria-label="Switch denomination"
      >
        <ArrowUpDown size={14} />
        <Digits text={counter} />
      </button>
    </div>
  );
}

export default CryptoFiat;
