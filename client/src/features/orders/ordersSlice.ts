import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  createPaymentOrder,
  getOrders,
  getUserOrders,
  updateOrderStatus,
  verifyPayment,
  type CreatePaymentOrderPayload,
  type UpdateOrderStatusPayload,
  type VerifyPaymentPayload
} from "./ordersAPI";
import type { ApiError, CreatePaymentOrderResponse, Order } from "../../types";

interface OrdersState {
  items: Order[];
  adminItems: Order[];
  current?: Order;
  paymentOrder?: CreatePaymentOrderResponse;
  loading: boolean;
  error: string | null;
}

const initialState: OrdersState = {
  items: [],
  adminItems: [],
  current: undefined,
  paymentOrder: undefined,
  loading: false,
  error: null
};

const getErrorMessage = (error: unknown): string => {
  const typed = error as ApiError;
  return typed?.message ?? "Something went wrong";
};

export const createPaymentOrderThunk = createAsyncThunk<CreatePaymentOrderResponse, CreatePaymentOrderPayload, { rejectValue: string }>(
  "orders/createPaymentOrder",
  async (payload, { rejectWithValue }) => {
    try {
      return await createPaymentOrder(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const verifyPaymentThunk = createAsyncThunk<Order, VerifyPaymentPayload, { rejectValue: string }>(
  "orders/verifyPayment",
  async (payload, { rejectWithValue }) => {
    try {
      return await verifyPayment(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchUserOrdersThunk = createAsyncThunk<Order[], void, { rejectValue: string }>(
  "orders/fetchUser",
  async (_, { rejectWithValue }) => {
    try {
      return await getUserOrders();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchAllOrdersThunk = createAsyncThunk<Order[], void, { rejectValue: string }>(
  "orders/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await getOrders();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateOrderStatusThunk = createAsyncThunk<Order, UpdateOrderStatusPayload, { rejectValue: string }>(
  "orders/updateStatus",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateOrderStatus(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    clearCurrentOrder: (state) => {
      state.current = undefined;
      state.paymentOrder = undefined;
    }
  },
  extraReducers: (builder) => {
    const handlePending = (state: OrdersState) => {
      state.loading = true;
      state.error = null;
    };
    const handleRejected = (state: OrdersState, action: { payload?: string }) => {
      state.loading = false;
      state.error = action.payload ?? "Unexpected error";
    };

    builder
      .addCase(createPaymentOrderThunk.pending, handlePending)
      .addCase(createPaymentOrderThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentOrder = action.payload;
      })
      .addCase(createPaymentOrderThunk.rejected, (state, action) => {
        handleRejected(state, action);
        state.paymentOrder = undefined;
      })
      .addCase(verifyPaymentThunk.pending, handlePending)
      .addCase(verifyPaymentThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
        state.items = [action.payload, ...state.items];
        state.paymentOrder = undefined;
      })
      .addCase(verifyPaymentThunk.rejected, (state, action) => {
        handleRejected(state, action);
        state.paymentOrder = undefined;
      })
      .addCase(fetchUserOrdersThunk.pending, handlePending)
      .addCase(fetchUserOrdersThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchUserOrdersThunk.rejected, handleRejected)
      .addCase(fetchAllOrdersThunk.pending, handlePending)
      .addCase(fetchAllOrdersThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.adminItems = action.payload;
      })
      .addCase(fetchAllOrdersThunk.rejected, handleRejected)
      .addCase(updateOrderStatusThunk.pending, handlePending)
      .addCase(updateOrderStatusThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.adminItems = state.adminItems.map((order) => (order._id === action.payload._id ? action.payload : order));
        state.items = state.items.map((order) => (order._id === action.payload._id ? action.payload : order));
        if (state.current?._id === action.payload._id) {
          state.current = action.payload;
        }
      })
      .addCase(updateOrderStatusThunk.rejected, handleRejected);
  }
});

export const { clearCurrentOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
