"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Copy, QrCode, X } from "lucide-react";
import type { UserProfile } from "@/types";
import {
  depositFunds,
  mockDepositAddress,
  withdrawFunds,
  WITHDRAW_FEE_GBP,
} from "@/lib/api/wallet";
import { MOTION, useReducedMotion } from "@/lib/design/motion";
import { money } from "@/lib/format";
import {
  convertFromUsd,
  convertToUsd,
  useCurrency,
} from "@/lib/store/currency";
import { toast } from "@/lib/store/toast";
import { CryptoFiat } from "@/components/ui/crypto-fiat";
import { Money } from "./money";
import "./account-sidebar.css";

function mockQrCells(value: string, n = 21): boolean[][] {
  const cells = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rand = () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 0xffffffff;
  };
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) cells[y][x] = rand() > 0.52;
  }
  const finder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const edge = x === 0 || y === 0 || x === 6 || y === 6;
        const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        cells[oy + y][ox + x] = edge || inner;
      }
    }
  };
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);
  return cells;
}

function MockQr({ value }: { value: string }) {
  const cells = useMemo(() => mockQrCells(value), [value]);
  const n = cells.length;
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="asb-qr" aria-hidden>
      <rect width={n} height={n} fill="#050308" />
      {cells.map((row, y) =>
        row.map((on, x) =>
          on ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#fff" />
          ) : null,
        ),
      )}
    </svg>
  );
}

function AvailableLine({ balanceUsd }: { balanceUsd: number }) {
  return (
    <p className="asb-available">
      <Money value={balanceUsd} decimals={2} /> available
    </p>
  );
}

async function copyAddress(address: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(address);
    } else {
      throw new Error("clipboard unavailable");
    }
    toast("Address copied.", { tone: "info" });
  } catch {
    try {
      const el = document.createElement("textarea");
      el.value = address;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      toast("Address copied.", { tone: "info" });
    } catch {
      toast("Couldn’t copy address.", { tone: "error" });
    }
  }
}

export function DepositModal({
  open,
  user,
  onClose,
  onCredited,
}: {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onCredited: (user: UserProfile) => void;
}) {
  const titleId = useId();
  const reduced = useReducedMotion();
  const currency = useCurrency((s) => s.currency);
  /** Fiat amount in session currency, from CryptoFiat. */
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const address = mockDepositAddress(user);
  const detailsId = `${titleId}-details`;
  const duration = (reduced ? 0 : MOTION.duration.fast) / 1000;

  useEffect(() => {
    if (open) {
      setAmount("");
      setError(null);
      setBusy(false);
      setShowDetails(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function credit(e: FormEvent) {
    e.preventDefault();
    const display = Number(amount);
    if (!display || display <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    const stored = +convertToUsd(display, currency).toFixed(2);
    setBusy(true);
    setError(null);
    try {
      const next = await depositFunds(stored);
      onCredited(next);
      toast(`${money(stored)} credited to your balance.`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deposit failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="asb-modal-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="asb-modal"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="asb-modal-head">
              <h2 id={titleId}>Deposit Funds</h2>
              <button
                type="button"
                className="asb-modal-x"
                aria-label="Close dialog"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form className="asb-modal-body" onSubmit={credit}>
              <div className="asb-amount-hero">
                <CryptoFiat
                  id="asb-deposit-amt"
                  className="asb-cf"
                  value={amount}
                  onAmountChange={setAmount}
                />
                <AvailableLine balanceUsd={user.balanceGBP} />
              </div>

              <div className="asb-modal-rest">
                <div className="asb-deposit-disclosure">
                  <button
                    type="button"
                    className="asb-details-toggle"
                    aria-expanded={showDetails}
                    aria-controls={detailsId}
                    onClick={() => setShowDetails((v) => !v)}
                  >
                    <QrCode className="h-4 w-4" />
                    <span>Deposit address</span>
                    <ChevronDown
                      className={`asb-details-chevron${showDetails ? " is-open" : ""}`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {showDetails && (
                      <motion.div
                        id={detailsId}
                        className="asb-deposit-details"
                        initial={
                          reduced ? { opacity: 0 } : { opacity: 0, height: 0 }
                        }
                        animate={
                          reduced
                            ? { opacity: 1 }
                            : { opacity: 1, height: "auto" }
                        }
                        exit={
                          reduced ? { opacity: 0 } : { opacity: 0, height: 0 }
                        }
                        transition={{ duration }}
                      >
                        <div className="asb-deposit-details-inner">
                          <div className="asb-qr-wrap">
                            <MockQr value={address} />
                          </div>
                          <div className="asb-field">
                            <label htmlFor="asb-deposit-addr">
                              Your Deposit Address
                            </label>
                            <div className="asb-field-box">
                              <span id="asb-deposit-addr" className="asb-addr">
                                {address}
                              </span>
                              <button
                                type="button"
                                className="asb-copy"
                                aria-label="Copy deposit address"
                                onClick={() => void copyAddress(address)}
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <p className="asb-note">
                            Demo: this address is display-only. Enter an amount
                            above to credit your mock balance, or spend on
                            checkout.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {error && <p className="asb-error">{error}</p>}

                <div className="asb-modal-actions">
                  <button
                    type="submit"
                    className="asb-btn asb-btn-accent asb-btn-block"
                    disabled={busy}
                  >
                    {busy ? "Crediting…" : "Add funds"}
                  </button>
                  <button
                    type="button"
                    className="asb-btn asb-btn-ghost asb-btn-block"
                    onClick={onClose}
                  >
                    Close
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function WithdrawModal({
  open,
  user,
  onClose,
  onWithdrawn,
}: {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onWithdrawn: (user: UserProfile) => void;
}) {
  const titleId = useId();
  const reduced = useReducedMotion();
  const currency = useCurrency((s) => s.currency);
  const [destination, setDestination] = useState("");
  /** Fiat amount in session currency, from CryptoFiat. */
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const duration = (reduced ? 0 : MOTION.duration.fast) / 1000;

  const displayBalance = convertFromUsd(user.balanceGBP, currency);

  useEffect(() => {
    if (open) {
      setDestination("");
      setAmount("");
      setError(null);
      setBusy(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const fillMax = useCallback(() => {
    setAmount(displayBalance.toFixed(2));
    setError(null);
  }, [displayBalance]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const dest = destination.trim();
    if (dest.length < 3) {
      setError("Enter a destination address.");
      return;
    }
    const display = Number(amount);
    if (!display || display <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    const stored = +convertToUsd(display, currency).toFixed(2);
    if (stored > user.balanceGBP) {
      setError("Amount exceeds your balance.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const next = await withdrawFunds({ amountGBP: stored, destination: dest });
      onWithdrawn(next);
      toast(`${money(stored)} withdrawn.`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Withdrawal failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="asb-modal-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="asb-modal"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="asb-modal-head">
              <h2 id={titleId}>Withdraw Funds</h2>
              <button
                type="button"
                className="asb-modal-x"
                aria-label="Close dialog"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form className="asb-modal-body" onSubmit={submit}>
              <div className="asb-amount-hero">
                <CryptoFiat
                  id="asb-wd-amt"
                  className="asb-cf"
                  value={amount}
                  onAmountChange={setAmount}
                  accessory={
                    <button
                      type="button"
                      className="asb-max"
                      onClick={fillMax}
                    >
                      Max
                    </button>
                  }
                />
                <AvailableLine balanceUsd={user.balanceGBP} />
              </div>

              <div className="asb-modal-rest">
                <div className="asb-field">
                  <label htmlFor="asb-wd-dest">Destination</label>
                  <div className="asb-field-box">
                    <input
                      id="asb-wd-dest"
                      placeholder="Address"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      autoComplete="off"
                    />
                  </div>
                </div>

                <div className="asb-fee">
                  <span>Transaction Fee</span>
                  <Money value={WITHDRAW_FEE_GBP} />
                </div>

                {error && <p className="asb-error">{error}</p>}

                <div className="asb-modal-actions">
                  <button
                    type="submit"
                    className="asb-btn asb-btn-accent asb-btn-block"
                    disabled={busy}
                  >
                    {busy ? "Working…" : "Withdraw"}
                  </button>
                  <button
                    type="button"
                    className="asb-btn asb-btn-ghost asb-btn-block"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
