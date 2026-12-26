"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/types";

export interface CartLine {
  productId: string;
  title: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  sellerName?: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  /** Returns what happened so callers can toast the truth:
   *  "added" | "incremented" (qty raised, capped at 5) | "max" (already at cap). */
  add: (product: Product, quantity?: number) => "added" | "incremented" | "max";
  remove: (productId: string) => void;
  clear: () => void;
  count: () => number;
  subtotal: () => number;
}

/** Backend checkout clamps quantity to 1..5 — keep the cart in sync. */
export const MAX_LINE_QUANTITY = 5;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (product, quantity = 1) => {
        const existing = get().lines.find((l) => l.productId === product._id);
        if (existing) {
          const nextQty = Math.min(MAX_LINE_QUANTITY, existing.quantity + quantity);
          if (nextQty === existing.quantity) return "max";
          set((state) => ({
            lines: state.lines.map((l) =>
              l.productId === product._id ? { ...l, quantity: nextQty } : l
            ),
          }));
          return "incremented";
        }
        set((state) => ({
          lines: [
            ...state.lines,
            {
              productId: product._id,
              title: product.name,
              thumbnail: product.thumbnail,
              price: product.price,
              discountPrice: product.discountPrice ?? null,
              sellerName: product.sellerName,
              quantity: Math.min(MAX_LINE_QUANTITY, Math.max(1, quantity)),
            },
          ],
        }));
        return "added";
      },
      remove: (productId) => set((state) => ({ lines: state.lines.filter((l) => l.productId !== productId) })),
      clear: () => set({ lines: [] }),
      count: () => get().lines.length,
      subtotal: () =>
        get().lines.reduce((sum, line) => {
          const effective = line.discountPrice && line.discountPrice > 0 ? line.discountPrice : line.price;
          return sum + effective * line.quantity;
        }, 0),
    }),
    { name: "pixelmart-cart", version: 1 }
  )
);
