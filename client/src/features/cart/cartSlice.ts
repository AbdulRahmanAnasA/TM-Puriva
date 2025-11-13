import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem, Product } from "../../types";

export interface CartState {
  items: CartItem[];
  subtotal: number;
  totalItems: number;
}

const initialState: CartState = {
  items: [],
  subtotal: 0,
  totalItems: 0
};

const calculateTotals = (state: CartState) => {
  state.subtotal = state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  state.totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product>) => {
      const existing = state.items.find((item) => item.product._id === action.payload._id);
      if (existing) {
        if (existing.quantity < action.payload.stock) {
          existing.quantity += 1;
        }
      } else {
        state.items.push({ product: action.payload, quantity: 1 });
      }
      calculateTotals(state);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.product._id !== action.payload);
      calculateTotals(state);
    },
    updateQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const item = state.items.find((cartItem) => cartItem.product._id === action.payload.productId);
      if (item) {
        const requested = Number.isFinite(action.payload.quantity) ? action.payload.quantity : 1;
        item.quantity = Math.max(1, Math.min(requested, item.product.stock));
      }
      calculateTotals(state);
    },
    clearCart: (state) => {
      state.items = [];
      calculateTotals(state);
    }
  }
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
