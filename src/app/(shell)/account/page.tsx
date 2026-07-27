"use client";

import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Order } from "@/types";
import { getOrders } from "@/lib/api/orders";
import { getTxns } from "@/lib/api/collection";
import { updateProfile } from "@/lib/api/auth";
import type { BalanceTxn } from "@/lib/mock/db";
import { useHydratedSession } from "@/lib/store/session";
import { shortDate } from "@/lib/format";
import { useMoney } from "@/lib/use-money";
import { toast } from "@/lib/store/toast";
import { ConfirmModal } from "@/components/confirm-modal";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";

const TABS = ["profile", "orders", "balance", "settings"] as const;
type Tab = (typeof TABS)[number];

export default function AccountPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <AccountInner />
    </Suspense>
  );
}

function AccountInner() {
  const router = useRouter();
  const search = useSearchParams();
  const { user, hydrated, patchUser, signOut } = useHydratedSession();
  const initialTab = (search.get("tab") as Tab) || "profile";
  const [tab, setTab] = useState<Tab>(
    TABS.includes(initialTab) ? initialTab : "profile",
  );

  useEffect(() => {
    if (hydrated && !user) router.replace("/auth?next=%2Faccount");
  }, [hydrated, user, router]);

  if (!hydrated || !user) return <LoadingBlock />;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        Account
      </h1>

      <div role="tablist" aria-label="Account sections" className="mt-6 flex gap-1 overflow-x-auto rounded-xl bg-surface-alt p-1">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold capitalize transition-colors ${
              tab === t ? "bg-accent text-accent-text-on" : "text-secondary hover:text-primary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "profile" && (
          <ProfileTab
            username={user.username}
            email={user.email}
            onSaved={(u) => patchUser(u)}
          />
        )}
        {tab === "orders" && <OrdersTab />}
        {tab === "balance" && <BalanceTab balance={user.balanceGBP} />}
        {tab === "settings" && <SettingsTab onDeleted={() => {
          signOut();
          try {
            localStorage.removeItem("tokemon-db-v1");
          } catch { /* fine */ }
          toast("Account deleted. See you around, trainer.");
          router.push("/");
        }} />}
      </div>
    </div>
  );
}

function ProfileTab({
  username,
  email,
  onSaved,
}: {
  username: string;
  email: string;
  onSaved: (patch: { username: string; email: string }) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const patch = {
      username: String(f.get("username")),
      email: String(f.get("email")),
    };
    setBusy(true);
    try {
      await updateProfile(patch);
      onSaved(patch);
      toast("Profile updated.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Update failed.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-md space-y-4">
      <div>
        <label htmlFor="acct-username" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">
          Username
        </label>
        <input
          id="acct-username"
          name="username"
          defaultValue={username}
          required
          minLength={3}
          className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 text-sm outline-none focus:border-accent"
        />
      </div>
      <div>
        <label htmlFor="acct-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">
          Email
        </label>
        <input
          id="acct-email"
          name="email"
          type="email"
          defaultValue={email}
          required
          className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 text-sm outline-none focus:border-accent"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="rounded-xl bg-accent px-6 py-2.5 text-sm font-bold text-accent-text-on disabled:opacity-60"
      >
        {busy ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

const ORDER_LABEL: Record<Order["type"], string> = {
  pack_purchase: "Pack purchase",
  marketplace_buy: "Marketplace buy",
  buyback: "Buyback",
  redemption: "Redemption",
};

function OrdersTab() {
  const money = useMoney();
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
        ctaLabel="Browse Pokéballs"
        ctaHref="/pokeballs"
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-hairline">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-hairline bg-surface text-left text-[11px] uppercase tracking-widest text-secondary">
            <th className="px-4 py-3 font-semibold">Type</th>
            <th className="px-4 py-3 font-semibold">Date</th>
            <th className="px-4 py-3 font-semibold">Amount</th>
            <th className="px-4 py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-hairline last:border-0">
              <td className="px-4 py-3 font-semibold">
                {ORDER_LABEL[o.type]}
                {o.qty && o.qty > 1 ? ` ×${o.qty}` : ""}
              </td>
              <td className="px-4 py-3 text-secondary">{shortDate(o.createdAt)}</td>
              <td className="px-4 py-3 font-mono">{money(o.amountGBP)}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    o.status === "complete"
                      ? "bg-success/15 text-success"
                      : o.status === "failed"
                        ? "bg-danger/15 text-danger"
                        : "bg-surface-alt text-secondary"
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

function BalanceTab({ balance }: { balance: number }) {
  const money = useMoney();
  const [txns, setTxns] = useState<BalanceTxn[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    setError(false);
    getTxns().then(setTxns).catch(() => setError(true));
  }, []);
  useEffect(load, [load]);

  return (
    <div>
      <div className="rounded-2xl border border-hairline bg-surface p-6">
        <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">
          Available balance
        </p>
        <p className="mt-1 font-mono text-3xl font-bold">{money(balance)}</p>
        <p className="mt-2 text-xs text-secondary">
          Balance comes from instant buybacks. Spend it on packs at checkout.
        </p>
      </div>
      <h2 className="mt-8 mb-3 font-display text-lg font-bold">Transactions</h2>
      {error ? (
        <ErrorBlock message="Couldn't load transactions." onRetry={load} />
      ) : !txns ? (
        <LoadingBlock label="Loading transactions…" />
      ) : txns.length === 0 ? (
        <EmptyState title="No transactions yet" message="Buybacks and balance spends will appear here." />
      ) : (
        <ul className="divide-y divide-hairline rounded-2xl border border-hairline">
          {txns.map((t) => (
            <li key={t.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div>
                <p className="font-semibold">{t.label}</p>
                <p className="text-xs text-secondary">{shortDate(t.createdAt)}</p>
              </div>
              <span
                className={`font-mono font-bold ${t.amountGBP >= 0 ? "text-rarity-uncommon" : ""}`}
              >
                {t.amountGBP >= 0 ? "+" : ""}
                {money(t.amountGBP)}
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
    <div className="max-w-md space-y-6">
      <section aria-label="Notifications" className="space-y-3">
        <h2 className="font-display text-lg font-bold">Notifications</h2>
        <ToggleRow label="Big pulls from packs I follow" checked={notifyPulls} onChange={setNotifyPulls} />
        <ToggleRow label="New pack drops and events" checked={notifyDrops} onChange={setNotifyDrops} />
      </section>

      <section aria-label="Wallet" className="space-y-3 border-t border-hairline pt-6">
        <h2 className="font-display text-lg font-bold">Wallet</h2>
        <button
          disabled
          title="Coming soon"
          className="w-full cursor-not-allowed rounded-xl border border-hairline px-4 py-3 text-left text-sm font-semibold text-secondary opacity-60"
        >
          Export vault wallet
          <span className="block text-xs font-normal">Coming soon — embedded wallet export</span>
        </button>
      </section>

      <section aria-label="Danger zone" className="border-t border-hairline pt-6">
        <button
          onClick={() => setConfirmDelete(true)}
          className="rounded-xl border border-danger/50 px-5 py-2.5 text-sm font-bold text-danger hover:bg-danger/10"
        >
          Delete account
        </button>
      </section>

      <ConfirmModal
        open={confirmDelete}
        title="Delete account"
        confirmLabel="Delete everything"
        confirmTone="danger"
        onConfirm={onDeleted}
        onClose={() => setConfirmDelete(false)}
      >
        <p>
          This deletes your mock account, collection, balance and order history.
          There&apos;s no undo.
        </p>
      </ConfirmModal>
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
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-hairline px-4 py-3 text-sm font-semibold">
      {label}
      <button
        role="switch"
        aria-checked={checked}
        onClick={(e) => {
          e.preventDefault();
          onChange(!checked);
        }}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-accent" : "bg-toggle-off"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-accent-text-on transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </label>
  );
}
