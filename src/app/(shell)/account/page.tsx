"use client";

import { Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Camera,
  ChevronRight,
  Mail,
  MapPin,
  UserRound,
} from "lucide-react";
import type { Order, UserProfile } from "@/types";
import { getOrders } from "@/lib/api/orders";
import { getTxns } from "@/lib/api/collection";
import { getWalletSummary } from "@/lib/api/wallet";
import type { BalanceTxn } from "@/lib/mock/db";
import { useHydratedSession } from "@/lib/store/session";
import { shortDate } from "@/lib/format";
import { toast } from "@/lib/store/toast";
import {
  AddressModal,
  DeleteAccountModal,
  EmailModal,
  PhotoModal,
  UsernameModal,
} from "@/components/account-profile-modals";
import { UserAvatar } from "@/components/user-avatar";
import { DepositModal, WithdrawModal } from "@/components/wallet-modals";
import { Money } from "@/components/money";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";
import { HeroRadialBackground } from "@/components/ui/background-snippets";
import { PageHeroTitle } from "@/components/ui/page-hero-title";
import "./account.css";

const TABS = ["profile", "orders", "balance", "settings"] as const;
type Tab = (typeof TABS)[number];
const TAB_LABEL: Record<Tab, string> = {
  profile: "Profile",
  orders: "Orders",
  balance: "Balance",
  settings: "Settings",
};

type ProfileModal = "photo" | "username" | "email" | "address" | null;
type WalletModal = "deposit" | "withdraw" | null;

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <HeroRadialBackground className="acct-page min-h-full">
          <LoadingBlock />
        </HeroRadialBackground>
      }
    >
      <AccountInner />
    </Suspense>
  );
}

function AccountInner() {
  const router = useRouter();
  const search = useSearchParams();
  const { user, hydrated, setUser, signOut } = useHydratedSession();
  const initialTab = (search.get("tab") as Tab) || "profile";
  const [tab, setTab] = useState<Tab>(
    TABS.includes(initialTab) ? initialTab : "profile",
  );
  const [profileModal, setProfileModal] = useState<ProfileModal>(null);
  const [walletModal, setWalletModal] = useState<WalletModal>(null);
  const [points, setPoints] = useState<number | null>(null);

  useEffect(() => {
    const next = (search.get("tab") as Tab) || "profile";
    if (TABS.includes(next)) setTab(next);
  }, [search]);

  useEffect(() => {
    if (hydrated && !user) router.replace("/auth?next=%2Faccount");
  }, [hydrated, user, router]);

  useEffect(() => {
    if (!hydrated || !user) return;
    let cancelled = false;
    getWalletSummary()
      .then((s) => {
        if (!cancelled) setPoints(s.points);
      })
      .catch(() => {
        if (!cancelled) setPoints(null);
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, user]);

  const selectTab = useCallback(
    (next: Tab) => {
      setTab(next);
      const params = new URLSearchParams(search.toString());
      if (next === "profile") params.delete("tab");
      else params.set("tab", next);
      const qs = params.toString();
      router.replace(qs ? `/account?${qs}` : "/account", { scroll: false });
    },
    [router, search],
  );

  const onProfileSaved = useCallback(
    (next: UserProfile) => {
      setUser(next);
    },
    [setUser],
  );

  if (!hydrated || !user) {
    return (
      <HeroRadialBackground className="acct-page min-h-full">
        <LoadingBlock />
      </HeroRadialBackground>
    );
  }

  const address = user.shippingAddress;
  const addressSummary = address
    ? `${address.line1}, ${address.city}, ${address.postcode}`
    : "Not added";

  return (
    <HeroRadialBackground className="acct-page min-h-full">
      <PageHeroTitle>Profile</PageHeroTitle>
      <div className="acct-inner relative z-[1]">

        <div className="acct-identity">
          <button
            type="button"
            className="acct-avatar-btn"
            aria-label="Change profile photo"
            onClick={() => setProfileModal("photo")}
          >
            <UserAvatar
              username={user.username}
              avatarUrl={user.avatarUrl}
              size="lg"
            />
            <span className="acct-avatar-edit">
              <Camera />
            </span>
          </button>
          <div className="acct-id-copy">
            <p className="acct-id-name">{user.username}</p>
            <p className="acct-id-meta">
              User · {user.email}
            </p>
          </div>
        </div>

        <div className="asb-wallet acct-wallet">
          <p className="asb-wallet-label">Wallet Balance</p>
          <p className="asb-wallet-value">
            <Money value={user.balanceGBP} />
          </p>
          <div className="asb-wallet-actions">
            <button
              type="button"
              className="asb-btn asb-btn-funds"
              onClick={() => setWalletModal("deposit")}
            >
              Add Funds
            </button>
            <button
              type="button"
              className="asb-btn asb-btn-withdraw"
              onClick={() => setWalletModal("withdraw")}
            >
              Withdrawal
            </button>
          </div>
          {points != null && (
            <dl className="asb-xp">
              <dt>Points</dt>
              <dd>{points.toLocaleString("en-GB")}</dd>
            </dl>
          )}
        </div>

        <div role="tablist" aria-label="Account sections" className="acct-tabs">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className="acct-tab"
              onClick={() => selectTab(t)}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </div>

        <div className="acct-panel">
          {tab === "profile" && (
            <div className="acct-rows">
              <SettingsRow
                icon={<Camera />}
                label="Profile photo"
                value={user.avatarUrl ? "Custom photo" : "Default avatar"}
                onClick={() => setProfileModal("photo")}
              />
              <SettingsRow
                icon={<UserRound />}
                label="Username"
                value={user.username}
                onClick={() => setProfileModal("username")}
              />
              <SettingsRow
                icon={<Mail />}
                label="Email"
                value={user.email}
                onClick={() => setProfileModal("email")}
              />
              <SettingsRow
                icon={<MapPin />}
                label="Shipping address"
                value={addressSummary}
                onClick={() => setProfileModal("address")}
              />
            </div>
          )}
          {tab === "orders" && <OrdersTab />}
          {tab === "balance" && <BalanceTab />}
          {tab === "settings" && (
            <SettingsTab
              onDeleted={() => {
                signOut();
                try {
                  localStorage.removeItem("catcha-db-v1");
                } catch {
                  /* fine */
                }
                toast("Account deleted. See you around, trainer.");
                router.push("/");
              }}
            />
          )}
        </div>
      </div>

      <PhotoModal
        open={profileModal === "photo"}
        user={user}
        onClose={() => setProfileModal(null)}
        onSaved={onProfileSaved}
      />
      <UsernameModal
        open={profileModal === "username"}
        user={user}
        onClose={() => setProfileModal(null)}
        onSaved={onProfileSaved}
      />
      <EmailModal
        open={profileModal === "email"}
        user={user}
        onClose={() => setProfileModal(null)}
        onSaved={onProfileSaved}
      />
      <AddressModal
        open={profileModal === "address"}
        user={user}
        onClose={() => setProfileModal(null)}
        onSaved={onProfileSaved}
      />
      <DepositModal
        open={walletModal === "deposit"}
        user={user}
        onClose={() => setWalletModal(null)}
        onCredited={(next) => setUser(next)}
      />
      <WithdrawModal
        open={walletModal === "withdraw"}
        user={user}
        onClose={() => setWalletModal(null)}
        onWithdrawn={(next) => setUser(next)}
      />
    </HeroRadialBackground>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="acct-row" onClick={onClick}>
      <span className="acct-row-icon">{icon}</span>
      <span className="acct-row-copy">
        <span className="acct-row-label">{label}</span>
        <span className="acct-row-value">{value}</span>
      </span>
      <ChevronRight className="acct-row-chev h-4 w-4" />
    </button>
  );
}

const ORDER_LABEL: Record<Order["type"], string> = {
  pack_purchase: "Pack purchase",
  marketplace_buy: "Marketplace buy",
  buyback: "Buyback",
  redemption: "Redemption",
};

function OrdersTab() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    setError(false);
    getOrders().then(setOrders).catch(() => setError(true));
  }, []);
  useEffect(load, [load]);

  if (error) return <ErrorBlock message="Couldn't load orders." onRetry={load} />;
  if (!orders) return <LoadingBlock label="Loading orders…" />;
  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        message="Your pack purchases, buybacks and redemptions will show here."
        ctaLabel="Browse Machines"
        ctaHref="/machines"
      />
    );
  }

  return (
    <div className="acct-table-wrap">
      <table className="acct-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>
                {ORDER_LABEL[o.type]}
                {o.qty && o.qty > 1 ? ` ×${o.qty}` : ""}
              </td>
              <td className="acct-muted">{shortDate(o.createdAt)}</td>
              <td>
                <Money value={o.amountGBP} />
              </td>
              <td>
                <span
                  className={`acct-status acct-status--${
                    o.status === "complete"
                      ? "complete"
                      : o.status === "failed"
                        ? "failed"
                        : "pending"
                  }`}
                >
                  {o.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BalanceTab() {
  const [txns, setTxns] = useState<BalanceTxn[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    setError(false);
    getTxns().then(setTxns).catch(() => setError(true));
  }, []);
  useEffect(load, [load]);

  return (
    <div>
      <p className="acct-section-title">Transactions</p>
      {error ? (
        <ErrorBlock message="Couldn't load transactions." onRetry={load} />
      ) : !txns ? (
        <LoadingBlock label="Loading transactions…" />
      ) : txns.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          message="Buybacks, deposits and balance spends will appear here."
        />
      ) : (
        <ul className="acct-ledger">
          {txns.map((t) => (
            <li key={t.id} className="acct-ledger-item">
              <div>
                <p className="acct-ledger-label">{t.label}</p>
                <p className="acct-ledger-date">{shortDate(t.createdAt)}</p>
              </div>
              <span className={t.amountGBP >= 0 ? "acct-credit" : ""}>
                {t.amountGBP >= 0 ? "+" : ""}
                <Money value={t.amountGBP} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SettingsTab({ onDeleted }: { onDeleted: () => void }) {
  const [notifyPulls, setNotifyPulls] = useState(true);
  const [notifyDrops, setNotifyDrops] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="acct-settings">
      <section aria-label="Notifications">
        <h2 className="acct-section-title">Notifications</h2>
        <div className="acct-rows">
          <ToggleRow
            label="Big pulls from packs I follow"
            checked={notifyPulls}
            onChange={setNotifyPulls}
          />
          <ToggleRow
            label="New pack drops and events"
            checked={notifyDrops}
            onChange={setNotifyDrops}
          />
        </div>
      </section>

      <section aria-label="Wallet" className="space-y-3">
        <h2 className="acct-section-title">Wallet</h2>
        <button
          type="button"
          disabled
          title="Coming soon"
          className="acct-row"
          style={{ opacity: 0.55, cursor: "not-allowed" }}
        >
          <span className="acct-row-copy">
            <span className="acct-row-label">Export vault wallet</span>
            <span className="acct-row-value">Coming soon — embedded wallet export</span>
          </span>
        </button>
      </section>

      <section aria-label="Danger zone" className="acct-danger">
        <h2 className="acct-section-title">Danger zone</h2>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="asb-btn acct-btn-danger"
          style={{ minHeight: "2.6rem", padding: "0.55rem 1rem" }}
        >
          Delete account
        </button>
      </section>

      <DeleteAccountModal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={onDeleted}
      />
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="acct-toggle">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="acct-switch"
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}
