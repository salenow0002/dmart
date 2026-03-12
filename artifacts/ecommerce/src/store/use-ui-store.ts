import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIStore {
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  wishlist: number[];
  addToWishlist: (id: number) => void;
  removeFromWishlist: (id: number) => void;
  toggleWishlist: (id: number) => void;
  isWishlisted: (id: number) => boolean;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      isCartOpen: false,
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
      wishlist: [],
      addToWishlist: (id) => set((state) => ({ wishlist: [...state.wishlist.filter(w => w !== id), id] })),
      removeFromWishlist: (id) => set((state) => ({ wishlist: state.wishlist.filter(w => w !== id) })),
      toggleWishlist: (id) => {
        const { wishlist } = get();
        if (wishlist.includes(id)) {
          set({ wishlist: wishlist.filter(w => w !== id) });
        } else {
          set({ wishlist: [...wishlist, id] });
        }
      },
      isWishlisted: (id) => get().wishlist.includes(id),
    }),
    { name: "ecom-ui-store" }
  )
);
