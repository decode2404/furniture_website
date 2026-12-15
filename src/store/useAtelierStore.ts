"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface BagItem {
  productId: string;
  slug: string;
  name: string;
  variantId: string;
  variantName: string;
  sku: string;
  unitPriceInr: number;
  imageUrl: string;
  imageAlt: string;
  quantity: number;
}

export interface WishlistEntry {
  productId: string;
  slug: string;
  name: string;
  priceInr: number;
  imageUrl: string;
  imageAlt: string;
}

interface AtelierStoreState {
  bag: BagItem[];
  wishlist: WishlistEntry[];
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToBag: (item: Omit<BagItem, "quantity">, quantity?: number) => void;
  removeFromBag: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearBag: () => void;
  toggleWishlist: (entry: WishlistEntry) => void;
  setWishlist: (entries: WishlistEntry[]) => void;
  isWishlisted: (productId: string) => boolean;
}

export const useAtelierStore = create<AtelierStoreState>()(
  persist(
    (set, get) => ({
      bag: [],
      wishlist: [],
      cartDrawerOpen: false,
      openCartDrawer: () => set({ cartDrawerOpen: true }),
      closeCartDrawer: () => set({ cartDrawerOpen: false }),
      addToBag: (item, quantity = 1) => {
        set((state) => {
          const existing = state.bag.find((b) => b.variantId === item.variantId);
          if (existing) {
            return {
              bag: state.bag.map((b) =>
                b.variantId === item.variantId
                  ? { ...b, quantity: b.quantity + quantity }
                  : b
              ),
            };
          }
          return {
            bag: [...state.bag, { ...item, quantity }],
          };
        });
      },
      removeFromBag: (variantId) => {
        set((state) => ({
          bag: state.bag.filter((b) => b.variantId !== variantId),
        }));
      },
      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeFromBag(variantId);
          return;
        }
        set((state) => ({
          bag: state.bag.map((b) =>
            b.variantId === variantId ? { ...b, quantity } : b
          ),
        }));
      },
      clearBag: () => set({ bag: [] }),
      toggleWishlist: (entry) => {
        set((state) => {
          const exists = state.wishlist.some((w) => w.productId === entry.productId);
          return {
            wishlist: exists
              ? state.wishlist.filter((w) => w.productId !== entry.productId)
              : [...state.wishlist, entry],
          };
        });
      },
      setWishlist: (entries) => set({ wishlist: entries }),
      isWishlisted: (productId) =>
        get().wishlist.some((w) => w.productId === productId),
    }),
    {
      name: "veda-atelier-store-v1",
      partialize: (state) => ({
        bag: state.bag,
        wishlist: state.wishlist,
      }),
    }
  )
);
