"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  CircleUser,
  Hexagon,
  LogOut,
  ShoppingBag,
} from "lucide-react";
import { getWalletSummary } from "@/lib/api/wallet";
import { MOTION, useReducedMotion } from "@/lib/design/motion";
import { useHydratedSession } from "@/lib/store/session";
import { CurrencySelect } from "./currency-select";
import { Money } from "./money";
import { ThemeToggle } from "./theme-toggle";
import { UserAvatar } from "./user-avatar";
import { DepositModal, WithdrawModal } from "./wallet-modals";
import "./account-sidebar.css";

function formatPoints(n: number): string {
  return n.toLocaleString("en-GB");
}

function badgeLabel(count: number): string {
  return count > 99 ? "99+" : String(count);
}

export function AccountSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { user, patchUser, signOut } = useHydratedSession();
  const reduced = useReducedMotion();
  const [modal, setModal] = useState<"deposit" | "withdraw" | null>(null);
  const [ownedCount, setOwnedCount] = useState<number | null>(null);
  const [points, setPoints] = useState<number | null>(null);

  const duration = (reduced ? 0 : MOTION.duration.base) / 1000;

  useEffect(() => {
    if (!open) setModal(null);
  }, [open]);

  useEffect(() => {
    if (open && !user) onClose();
  }, [open, user, onClose]);

  useEffect(() => {
    if (!open) return;
    onClose();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !modal) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, modal, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getWalletSummary()
      .then((s) => {
        if (cancelled) return;
        setOwnedCount(s.ownedCount);
        setPoints(s.points);
      })
      .catch(() => {
        if (!cancelled) {
          setOwnedCount(null);
          setPoints(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!user) return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              key="asb-backdrop"
              aria-label="Close account"
              className="asb-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration }}
              onClick={onClose}
            />
            <motion.aside
              key="asb-panel"
              className="asb-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Account"
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: 28 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: 28 }}
              transition={{ duration, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="asb-head">
                <button
                  type="button"
                  className="asb-collapse"
                  aria-label="Close account"
                  onClick={onClose}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <div className="asb-user">
                  <UserAvatar
                    username={user.username}
                    avatarUrl={user.avatarUrl}
                  />
                  <div className="min-w-0">
                    <p className="asb-name">{user.username}</p>
                    <p className="asb-role">User</p>
                  </div>
                </div>
              </div>

              <div className="asb-wallet">
                <p className="asb-wallet-label">Wallet Balance</p>
                <p className="asb-wallet-value">
                  <Money value={user.balanceGBP} />
                </p>
                <div className="asb-wallet-actions">
                  <button
                    type="button"
                    className="asb-btn asb-btn-funds"
                    onClick={() => setModal("deposit")}
                  >
                    Add Funds
                  </button>
                  <button
                    type="button"
                    className="asb-btn asb-btn-withdraw"
                    onClick={() => setModal("withdraw")}
                  >
                    Withdrawal
                  </button>
                </div>
                {points != null && (
                  <dl className="asb-xp">
                    <dt>Points</dt>
                    <dd>{formatPoints(points)}</dd>
                  </dl>
                )}
              </div>

              <nav className="asb-nav" aria-label="Account">
                <Link
                  href="/account"
                  className="asb-nav-item"
                  aria-current={pathname === "/account" ? "page" : undefined}
                  onClick={onClose}
                >
                  <CircleUser />
                  Profile
                </Link>
                <Link
                  href="/collection"
                  className="asb-nav-item"
                  aria-current={
                    pathname.startsWith("/collection") ? "page" : undefined
                  }
                  onClick={onClose}
                >
                  <Hexagon />
                  My Cards
                  {ownedCount != null && ownedCount > 0 && (
                    <span className="asb-badge">{badgeLabel(ownedCount)}</span>
                  )}
                </Link>
                <Link
                  href="/account?tab=orders"
                  className="asb-nav-item"
                  onClick={onClose}
                >
                  <ShoppingBag />
                  My Orders
                </Link>
              </nav>

              <div className="asb-foot">
                <div className="asb-prefs">
                  <div className="asb-pref">
                    <span>Currency</span>
                    <CurrencySelect compact flush />
                  </div>
                  <div className="asb-pref">
                    <span>Theme</span>
                    <ThemeToggle flush />
                  </div>
                </div>
                <button
                  type="button"
                  className="asb-logout"
                  onClick={() => {
                    signOut();
                    onClose();
                  }}
                >
                  <LogOut />
                  Log Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <DepositModal
        open={modal === "deposit"}
        user={user}
        onClose={() => setModal(null)}
        onCredited={(next) => patchUser({ balanceGBP: next.balanceGBP })}
      />
      <WithdrawModal
        open={modal === "withdraw"}
        user={user}
        onClose={() => setModal(null)}
        onWithdrawn={(next) => patchUser({ balanceGBP: next.balanceGBP })}
      />
    </>
  );
}
