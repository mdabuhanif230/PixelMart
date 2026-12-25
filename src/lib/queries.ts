"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  AdminStats,
  BuyerStats,
  Category,
  Creator,
  Order,
  Pagination,
  Product,
  ProductListResponse,
  Review,
  SellerApplication,
  SellerStats,
  SessionUser,
  AdminUser,
  PaymentRow,
  NotificationItem,
} from "@/lib/types";

/* ------------------------------- public ------------------------------- */

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get<{ categories: Category[] }>("/categories", { anonymous: true }),
    staleTime: 5 * 60_000,
  });
}

export function useProductList(params: Record<string, string | number | undefined>) {
  const key = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  return useQuery({
    queryKey: ["products", key],
    queryFn: () => api.get<ProductListResponse>("/products", { query: params, anonymous: true }),
  });
}

export function useHomeList(kind: "featured" | "trending" | "recent" | "best-selling") {
  return useQuery({
    queryKey: ["products", kind],
    queryFn: () => api.get<{ products: Product[] }>(`/products/${kind}`, { anonymous: true }),
    staleTime: 60_000,
  });
}

export function useForYou(userId?: string | null, isAuthenticated = false) {
  return useQuery({
    queryKey: ["ai", "for-you", userId ?? (isAuthenticated ? "authenticated" : "guest")],
    queryFn: () =>
      api.get<{ products: Product[]; source: "personalized" | "popular"; reason: string }>("/ai/for-you", {
        anonymous: !isAuthenticated,
      }),
    staleTime: 60_000,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => api.get<{ product: Product }>(`/products/${id}`),
    enabled: Boolean(id),
  });
}

export function useProductReviews(id: string) {
  return useQuery({
    queryKey: ["reviews", "product", id],
    queryFn: () =>
      api.get<{
        reviews: Review[];
        stats: { average: number; count: number };
        viewerReview: Review | null;
        viewerCanReview: boolean;
        pagination: Pagination;
      }>(`/reviews/product/${id}`),
    enabled: Boolean(id),
  });
}

export function useFeaturedReviews() {
  return useQuery({
    queryKey: ["reviews", "featured"],
    queryFn: () => api.get<{ reviews: Review[] }>("/reviews/featured", { anonymous: true }),
    staleTime: 60_000,
  });
}

export function useCreators() {
  return useQuery({
    queryKey: ["creators"],
    queryFn: () => api.get<{ creators: Creator[] }>("/creators", { anonymous: true }),
    staleTime: 60_000,
  });
}

export function useCreator(id: string) {
  return useQuery({
    queryKey: ["creator", id],
    queryFn: () =>
      api.get<{ creator: SessionUser & { _id?: string; stats: { productCount: number; totalSales: number; avgRating: number } }; products: Product[]; pagination: Pagination }>(
        `/creators/${id}`
      ),
    enabled: Boolean(id),
  });
}

export function usePlatformStats() {
  return useQuery({
    queryKey: ["stats", "platform"],
    queryFn: () =>
      api.get<{ stats: { products: number; sellers: number; buyers: number; orders: number } }>("/stats/platform"),
    staleTime: 5 * 60_000,
  });
}

/* -------------------------------- me --------------------------------- */

export function useMe() {
  return useQuery({
    queryKey: ["me-full"],
    queryFn: () => api.get<{ user: SessionUser }>("/me"),
    retry: false,
  });
}

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () =>
      api.get<{ notifications: NotificationItem[]; unreadCount: number }>("/notifications"),
    refetchInterval: 30_000,
    enabled,
  });
}

export function useMyOrders(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["orders", "mine", params],
    queryFn: () => api.get<{ orders: Order[]; pagination: Pagination }>("/orders", { query: params }),
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => api.get<{ order: Order }>(`/orders/${id}`),
    enabled: Boolean(id),
  });
}

export function useMyReviews(params: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ["reviews", "me", params],
    queryFn: () => api.get<{ reviews: Review[]; pagination: Pagination }>("/reviews/me", { query: params }),
  });
}

export function useWishlist() {
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.get<{ products: Product[]; total: number }>("/wishlist"),
  });
}

export function useSellerApplication() {
  return useQuery({
    queryKey: ["seller-application"],
    queryFn: () => api.get<{ application: SellerApplication | null }>("/applications/me"),
    retry: false,
  });
}

/* ------------------------------ dashboards ---------------------------- */

export function useBuyerStats() {
  return useQuery({
    queryKey: ["stats", "buyer"],
    queryFn: () => api.get<BuyerStats>("/stats/buyer"),
  });
}

export function useSellerStats() {
  return useQuery({
    queryKey: ["stats", "seller"],
    queryFn: () => api.get<SellerStats>("/stats/seller"),
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["stats", "admin"],
    queryFn: () => api.get<AdminStats>("/stats/admin"),
  });
}

