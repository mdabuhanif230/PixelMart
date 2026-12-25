"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BellRing,
  Download,
  MessageSquareText,
  Package,
  Pencil,
  ShoppingBag,
  Star,
  Wallet,
} from "lucide-react";
import { DashboardHeading, Panel, StatCard, StatusPill, TableWrap } from "@/components/dashboard/parts";
import { EmptyState, Spinner } from "@/components/shared/States";
import { Rating } from "@/components/shared/Rating";
import { Pagination } from "@/components/shared/Pagination";
import { Reveal } from "@/components/shared/Reveal";
import { useBuyerStats, useMyOrders, useMyReviews, useNotifications } from "@/lib/queries";
import { api, downloadFile } from "@/lib/api";
import { toast } from "@/lib/toast";
import { usePageParam } from "@/lib/usePageParam";
import { formatDate, formatMoney, mediaUrlSafe } from "@/lib/utils";
import { DashboardDate } from "@/components/dashboard/dateStamp";

/* ============================== overview ============================== */

export function BuyerOverview() {
  const { data, isLoading } = useBuyerStats();
  const { data: ordersData } = useMyOrders({ page: 1 });
  const stats = data?.stats;
  const recent = data?.recentPurchases ?? [];

  if (isLoading) return <Spinner label="Loading your dashboard" />;

  return (
    <>
      <DashboardHeading
        eyebrow="Buyer dashboard"
        title="Welcome back to your hub"
        description="Track purchases, re-download your files and manage reviews — everything you own in one place."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Purchases" value={stats?.totalPurchases ?? 0} icon={<ShoppingBag size={19} />} hint="Paid orders" />
        <StatCard label="Total spent" value={formatMoney(stats?.totalSpent ?? 0)} icon={<Wallet size={19} />} accent="iris" hint="Across all orders" />
        <StatCard label="Downloadable" value={stats?.downloadableProducts ?? 0} icon={<Download size={19} />} accent="success" hint="Files you can grab" />
        <StatCard label="Reviews written" value={stats?.totalReviews ?? 0} icon={<Star size={19} />} accent="warning" hint="Verified purchases" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel title="Recent purchases" subtitle="Your latest orders and their status">
          {recent.length === 0 ? (
            <EmptyState
              title="No purchases yet"
              description="Everything you buy will show up here with instant download access."
              action={{ href: "/explore", label: "Find your first product" }}
            />
          ) : (
            <TableWrap>
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                  <th className="pb-3">Order</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((order) => (
                  <tr key={order._id} className="border-t border-line">
                    <td className="py-3 font-mono text-xs text-mute">{order.orderNumber}</td>
                    <td className="py-3 text-sm text-ink">{order.items.length}</td>
                    <td className="py-3 text-sm font-semibold text-ink">{formatMoney(order.total)}</td>
                    <td className="py-3"><StatusPill status={order.status} /></td>
                    <td className="py-3 text-xs text-faint">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
          <div className="mt-4 flex justify-end">
            <Link href="/dashboard/buyer/purchases" className="btn btn-outline-dark btn-xs">
              View all purchases →
            </Link>
          </div>
        </Panel>

        <Panel title="Quick actions" subtitle="Jump straight into a task" delay={0.06}>
          <div className="space-y-2.5">
            {[
              { href: "/explore", label: "Browse marketplace", icon: <Package size={15} /> },
              { href: "/dashboard/buyer/wishlist", label: "Open wishlist", icon: <Star size={15} /> },
              { href: "/dashboard/buyer/reviews", label: "Manage reviews", icon: <MessageSquareText size={15} /> },
              { href: "/become-seller", label: "Apply to sell", icon: <Pencil size={15} /> },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 px-4 py-3 text-sm text-mute transition-colors hover:border-volt/40 hover:text-volt"
              >
                <span className="text-volt">{action.icon}</span>
                {action.label}
                <span className="ml-auto text-xs">→</span>
              </Link>
            ))}
          </div>
          <div className="mt-5 rounded-xl border border-line bg-surface-2/50 p-4">
            <p className="text-xs leading-relaxed text-mute">
              <DashboardDate /> — your order history and downloads stay available forever.
            </p>
          </div>
        </Panel>
      </div>

      {ordersData?.pagination && ordersData.pagination.total > 0 && (
        <div className="mt-6">
          <Panel title="Order history" subtitle={`${ordersData.pagination.total} orders on record`}>
            <TableWrap>
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                  <th className="pb-3">Order #</th>
                  <th className="pb-3">Products</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {ordersData.orders.map((order) => (
                  <tr key={order._id} className="border-t border-line">
                    <td className="py-3 font-mono text-xs text-mute">{order.orderNumber}</td>
                    <td className="max-w-[240px] truncate py-3 text-sm text-ink">
                      {order.items.map((i) => i.title).join(", ")}
                    </td>
                    <td className="py-3 text-sm font-semibold text-ink">{formatMoney(order.total)}</td>
                    <td className="py-3"><StatusPill status={order.payment.status} /></td>
                    <td className="py-3 text-xs text-faint">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Panel>
        </div>
      )}
    </>
  );
}

/* ============================== purchases ============================= */

export function BuyerPurchases() {
  const [page, setPage] = usePageParam();
  const [status, setStatus] = useState("all");
  const { data, isLoading } = useMyOrders({ page, status: status === "all" ? undefined : status });
  const { data: notifications } = useNotifications();
  const productUpdates = (notifications?.notifications ?? []).filter((n) => n.type === "product");
  const [downloading, setDownloading] = useState("");

  const download = async (orderId: string, itemId: string, title: string) => {
    setDownloading(itemId);
    try {
      const name = await downloadFile(`/orders/${orderId}/download/${itemId}`, `${title}.zip`);
      toast.success("Download started", name);
    } catch (err) {
      toast.error("Download failed", (err as Error).message);
    } finally {
      setDownloading("");
    }
  };

  const orders = data?.orders ?? [];

  return (
    <>
      <DashboardHeading
        eyebrow="My purchases"
        title="Orders & downloads"
        description="Every paid order, with permanent access to its files."
        action={
          <label className="flex items-center gap-2 text-sm text-mute">
            Status
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input-dark h-9 px-3 text-sm">
              {["all", "paid", "pending", "failed", "cancelled"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        }
      />

