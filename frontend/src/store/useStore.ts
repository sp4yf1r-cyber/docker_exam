import { create } from 'zustand';

export interface CartItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface User {
  id: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  cart: CartItem[];
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  initFromStorage: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  token: null,
  cart: [],

  setUser: (user) => set({ user }),

  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
    set({ token });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null, cart: [] });
  },

  addToCart: (item) => {
    const cart = get().cart;
    const existing = cart.find((i) => i.productId === item.productId);
    if (existing) {
      set({
        cart: cart.map((i) =>
          i.productId === item.productId
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        ),
      });
    } else {
      set({ cart: [...cart, { ...item, quantity: 1 }] });
    }
  },

  removeFromCart: (productId) => {
    set({ cart: get().cart.filter((i) => i.productId !== productId) });
  },

  updateCartQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set({
      cart: get().cart.map((i) =>
        i.productId === productId ? { ...i, quantity } : i,
      ),
    });
  },

  clearCart: () => set({ cart: [] }),

  initFromStorage: () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token) {
      set({ token });
    }
    if (userStr) {
      try {
        set({ user: JSON.parse(userStr) });
      } catch {}
    }
  },
}));
