"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bell, Check, PackageCheck, Sparkles, TriangleAlert } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useNotifications } from "@/lib/queries";
import { useHydrated } from "@/lib/useHydrated";
import { api } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";

const fallbackUpdates: NotificationItem[] = [
  {
    _id: "welcome",
    recipient: "",
    title: "Welcome to PixelMart",
    message: "Explore products, save favorites and discover work from independent creators.",
    type: "info",
    href: "/explore",
    read: true,
    createdAt: new Date().toISOString(),
  },
];

export function NotificationCenter() {
  const { isAuthenticated, loading } = useSession();
  const hydrated = useHydrated();
  const { data, refetch } = useNotifications(isAuthenticated);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !panelRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const notifications = hydrated && isAuthenticated
    ? (data?.notifications ?? [])
    : fallbackUpdates;
  const unreadCount = hydrated && isAuthenticated ? (data?.unreadCount ?? 0) : 0;

  const markAllAsRead = async () => {
    if (!isAuthenticated) return;
    await api.patch("/notifications/read-all");
    await refetch();
  };

  const openNotification = async (notification: NotificationItem) => {
    setOpen(false);
    if (isAuthenticated && !notification.read) {
      await api.patch(`/notifications/${notification._id}/read`).catch(() => undefined);
      await refetch();
    }
  };

  const iconFor = (type: NotificationItem["type"]) => {
    if (type === "order") return <PackageCheck size={15} />;
    if (type === "warning") return <TriangleAlert size={15} />;
    if (type === "success" || type === "application") return <Check size={15} />;
    return <Sparkles size={15} />;
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="btn btn-ghost btn-sm btn-circle relative border border-line text-mute hover:text-ink"
        aria-label={unreadCount ? `PixelMart updates, ${unreadCount} unread` : "PixelMart updates"}
        aria-expanded={open}
        aria-haspopup="dialog"
        disabled={!hydrated || loading}
      >
        <Bell size={16} />
        {(unreadCount > 0 || !isAuthenticated) && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
            {unreadCount > 0 ? (unreadCount > 99 ? "99+" : unreadCount) : "1"}
          </span>
        )}
      </button>

