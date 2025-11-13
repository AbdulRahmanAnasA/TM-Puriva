import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ApiError, PaginatedResponse, Product } from "../../types";
import { createProduct, deleteProduct, getProduct, getProducts, updateProduct, type ProductPayload, type ProductQueryParams } from "./productsAPI";


interface ProductsState {
  items: Product[];
  selected?: Product;
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  selected: undefined,
  total: 0,
  page: 1,
  pageSize: 12,
  loading: false,
  error: null
};

const getErrorMessage = (error: unknown) => {
  const typed = error as ApiError;
  return typed?.message ?? "Something went wrong";
};

export const fetchProductsThunk = createAsyncThunk<PaginatedResponse<Product>, ProductQueryParams | undefined, { rejectValue: string }>(
  "products/fetchList",
  async (params, { rejectWithValue }) => {
    try {
      return await getProducts(params);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchProductThunk = createAsyncThunk<Product, string, { rejectValue: string }>(
  "products/fetchOne",
  async (productId, { rejectWithValue }) => {
    try {
      return await getProduct(productId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const createProductThunk = createAsyncThunk<Product, ProductPayload, { rejectValue: string }>(
  "products/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await createProduct(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateProductThunk = createAsyncThunk<Product, { productId: string; payload: Partial<ProductPayload> }, { rejectValue: string }>(
  "products/update",
  async ({ productId, payload }, { rejectWithValue }) => {
    try {
      return await updateProduct(productId, payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteProductThunk = createAsyncThunk<string, string, { rejectValue: string }>(
  "products/delete",
  async (productId, { rejectWithValue }) => {
    try {
      return await deleteProduct(productId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    clearSelected: (state) => {
      state.selected = undefined;
    },
    setPagination: (state, action: PayloadAction<{ page: number; pageSize: number }>) => {
      state.page = action.payload.page;
      state.pageSize = action.payload.pageSize;
    }
  },
  extraReducers: (builder) => {
    const handlePending = (state: ProductsState) => {
      state.loading = true;
      state.error = null;
    };
    const handleRejected = (state: ProductsState, action: { payload?: string }) => {
      state.loading = false;
      state.error = action.payload ?? "Unexpected error";
    };

    builder
      .addCase(fetchProductsThunk.pending, handlePending)
      .addCase(fetchProductsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.pageSize = action.payload.pageSize;
      })
      .addCase(fetchProductsThunk.rejected, handleRejected)
      .addCase(fetchProductThunk.pending, handlePending)
      .addCase(fetchProductThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.selected = action.payload;
      })
      .addCase(fetchProductThunk.rejected, handleRejected)
      .addCase(createProductThunk.pending, handlePending)
      .addCase(createProductThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = [action.payload, ...state.items];
        state.total += 1;
      })
      .addCase(createProductThunk.rejected, handleRejected)
      .addCase(updateProductThunk.pending, handlePending)
      .addCase(updateProductThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.map((item) => (item._id === action.payload._id ? action.payload : item));
        if (state.selected?._id === action.payload._id) {
          state.selected = action.payload;
        }
      })
      .addCase(updateProductThunk.rejected, handleRejected)
      .addCase(deleteProductThunk.pending, handlePending)
      .addCase(deleteProductThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((item) => item._id !== action.payload);
        state.total = Math.max(0, state.total - 1);
        if (state.selected?._id === action.payload) {
          state.selected = undefined;
        }
      })
      .addCase(deleteProductThunk.rejected, handleRejected);
  }
});

export const { clearSelected, setPagination } = productSlice.actions;
export default productSlice.reducer;
