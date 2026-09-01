"use client";

import {
  useEffect,
  useId,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ShippingAddress, UserProfile } from "@/types";
import { updateProfile } from "@/lib/api/auth";
import { MOTION, useReducedMotion } from "@/lib/design/motion";
import { toast } from "@/lib/store/toast";
import { UserAvatar } from "./user-avatar";
import "./account-sidebar.css";

async function fileToAvatarDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be under 5 MB.");
  }
  const bitmap = await createImageBitmap(file);
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Couldn’t process that image.");
  }
  const s = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - s) / 2;
  const sy = (bitmap.height - s) / 2;
  ctx.drawImage(bitmap, sx, sy, s, s, 0, 0, size, size);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

function AccountDialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const reduced = useReducedMotion();
  const duration = (reduced ? 0 : MOTION.duration.fast) / 1000;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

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
              <h2 id={titleId}>{title}</h2>
              <button
                type="button"
                className="asb-modal-x"
                aria-label="Close dialog"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PhotoModal({
  open,
  user,
  onClose,
  onSaved,
}: {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSaved: (user: UserProfile) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setPreview(user.avatarUrl ?? null);
      setBusy(false);
      setError(null);
    }
  }, [open, user.avatarUrl]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      setPreview(await fileToAvatarDataUrl(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t read that image.");
    }
  }

  async function save() {
    if (!preview) {
      setError("Pick a photo first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const next = await updateProfile({ avatarUrl: preview });
      onSaved(next);
      toast("Profile photo updated.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t save photo.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const next = await updateProfile({ avatarUrl: null });
      onSaved(next);
      toast("Profile photo removed.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t remove photo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountDialog open={open} title="Profile photo" onClose={onClose}>
      <div className="asb-modal-body">
        <div className="acct-photo-preview">
          <UserAvatar
            username={user.username}
            avatarUrl={preview ?? undefined}
            size="lg"
          />
        </div>
        <div className="asb-field">
          <label htmlFor="acct-photo-file">Upload image</label>
          <input
            id="acct-photo-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="acct-file"
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
        </div>
        <p className="asb-note">
          Square crop, saved on your Catcha profile. Demo stores a compressed
          preview — not a vault asset.
        </p>
        {error && <p className="asb-error">{error}</p>}
        <div className="asb-modal-actions">
          <button
            type="button"
            className="asb-btn asb-btn-accent asb-btn-block"
            disabled={busy || !preview}
            onClick={() => void save()}
          >
            {busy ? "Saving…" : "Save photo"}
          </button>
          {user.avatarUrl && (
            <button
              type="button"
              className="asb-btn asb-btn-ghost asb-btn-block"
              disabled={busy}
              onClick={() => void remove()}
            >
              Remove photo
            </button>
          )}
          <button
            type="button"
            className="asb-btn asb-btn-ghost asb-btn-block"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </AccountDialog>
  );
}

export function UsernameModal({
  open,
  user,
  onClose,
  onSaved,
}: {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSaved: (user: UserProfile) => void;
}) {
  const [username, setUsername] = useState(user.username);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setUsername(user.username);
      setBusy(false);
      setError(null);
    }
  }, [open, user.username]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const next = await updateProfile({ username });
      onSaved(next);
      toast("Username updated.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t save username.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountDialog open={open} title="Edit username" onClose={onClose}>
      <form className="asb-modal-body" onSubmit={submit}>
        <div className="asb-field">
          <label htmlFor="acct-username">Username</label>
          <div className="asb-field-box">
            <input
              id="acct-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              minLength={3}
              maxLength={24}
              required
            />
          </div>
        </div>
        <p className="asb-note">3–24 letters, numbers, dots, underscores or hyphens.</p>
        {error && <p className="asb-error">{error}</p>}
        <div className="asb-modal-actions">
          <button
            type="submit"
            className="asb-btn asb-btn-accent asb-btn-block"
            disabled={busy}
          >
            {busy ? "Saving…" : "Save username"}
          </button>
          <button
            type="button"
            className="asb-btn asb-btn-ghost asb-btn-block"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </AccountDialog>
  );
}

export function EmailModal({
  open,
  user,
  onClose,
  onSaved,
}: {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSaved: (user: UserProfile) => void;
}) {
  const [email, setEmail] = useState(user.email);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setEmail(user.email);
      setBusy(false);
      setError(null);
    }
  }, [open, user.email]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const next = await updateProfile({ email });
      onSaved(next);
      toast("Email updated.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t save email.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountDialog open={open} title="Edit email" onClose={onClose}>
      <form className="asb-modal-body" onSubmit={submit}>
        <div className="asb-field">
          <label htmlFor="acct-email">Email</label>
          <div className="asb-field-box">
            <input
              id="acct-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
        </div>
        {error && <p className="asb-error">{error}</p>}
        <div className="asb-modal-actions">
          <button
            type="submit"
            className="asb-btn asb-btn-accent asb-btn-block"
            disabled={busy}
          >
            {busy ? "Saving…" : "Save email"}
          </button>
          <button
            type="button"
            className="asb-btn asb-btn-ghost asb-btn-block"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </AccountDialog>
  );
}

export function AddressModal({
  open,
  user,
  onClose,
  onSaved,
}: {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSaved: (user: UserProfile) => void;
}) {
  const existing = user.shippingAddress;
  const [name, setName] = useState(existing?.name ?? "");
  const [line1, setLine1] = useState(existing?.line1 ?? "");
  const [city, setCity] = useState(existing?.city ?? "");
  const [postcode, setPostcode] = useState(existing?.postcode ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(user.shippingAddress?.name ?? "");
    setLine1(user.shippingAddress?.line1 ?? "");
    setCity(user.shippingAddress?.city ?? "");
    setPostcode(user.shippingAddress?.postcode ?? "");
    setBusy(false);
    setError(null);
  }, [open, user.shippingAddress]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const address: ShippingAddress = { name, line1, city, postcode };
    setBusy(true);
    setError(null);
    try {
      const next = await updateProfile({ shippingAddress: address });
      onSaved(next);
      toast(existing ? "Shipping address updated." : "Shipping address saved.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t save address.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountDialog
      open={open}
      title={existing ? "Edit shipping address" : "Add shipping address"}
      onClose={onClose}
    >
      <form className="asb-modal-body" onSubmit={submit}>
        <div className="asb-field">
          <label htmlFor="acct-addr-name">Full name</label>
          <div className="asb-field-box">
            <input
              id="acct-addr-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Ash Ketchum"
              required
            />
          </div>
        </div>
        <div className="asb-field">
          <label htmlFor="acct-addr-line1">Address line 1</label>
          <div className="asb-field-box">
            <input
              id="acct-addr-line1"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              autoComplete="address-line1"
              placeholder="1 Victory Road"
              required
            />
          </div>
        </div>
        <div className="acct-addr-grid">
          <div className="asb-field">
            <label htmlFor="acct-addr-city">City</label>
            <div className="asb-field-box">
              <input
                id="acct-addr-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                autoComplete="address-level2"
                placeholder="London"
                required
              />
            </div>
          </div>
          <div className="asb-field">
            <label htmlFor="acct-addr-postcode">Postcode</label>
            <div className="asb-field-box">
              <input
                id="acct-addr-postcode"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
                autoComplete="postal-code"
                placeholder="SW1A 1AA"
                required
              />
            </div>
          </div>
        </div>
        <p className="asb-note">
          Used for vault redemptions. UK postcode, same fields as ship-it.
        </p>
        {error && <p className="asb-error">{error}</p>}
        <div className="asb-modal-actions">
          <button
            type="submit"
            className="asb-btn asb-btn-accent asb-btn-block"
            disabled={busy}
          >
            {busy ? "Saving…" : existing ? "Save address" : "Add address"}
          </button>
          <button
            type="button"
            className="asb-btn asb-btn-ghost asb-btn-block"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </AccountDialog>
  );
}

export function DeleteAccountModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AccountDialog open={open} title="Delete account" onClose={onClose}>
      <div className="asb-modal-body">
        <p className="asb-note" style={{ color: "rgba(255,255,255,0.78)" }}>
          This deletes your mock account, collection, balance and order history.
          There&apos;s no undo.
        </p>
        <div className="asb-modal-actions">
          <button
            type="button"
            className="asb-btn asb-btn-block acct-btn-danger"
            onClick={onConfirm}
          >
            Delete everything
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
    </AccountDialog>
  );
}
