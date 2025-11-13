

import { tokenStorage } from "../../utils/storage";
import type { ApiError, AuthResponse, UserProfile } from "../../types";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { addAddress, deleteAddress, fetchProfile, loginUser, registerUser, updateAddress, updateProfile, type AddressPayload, type LoginPayload, type RegisterPayload, type UpdateProfilePayload } from "./authAPI";

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: tokenStorage.get(),
  loading: false,
  error: null
};

const getErrorMessage = (error: unknown) => {
  const typed = error as ApiError;
  return typed?.message ?? "Something went wrong";
};

export const registerThunk = createAsyncThunk<AuthResponse, RegisterPayload, { rejectValue: string }>(
  "auth/register",
  async (payload, { rejectWithValue }) => {
    try {
      return await registerUser(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const loginThunk = createAsyncThunk<AuthResponse, LoginPayload, { rejectValue: string }>(
  "auth/login",
  async (payload, { rejectWithValue }) => {
    try {
      return await loginUser(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchProfileThunk = createAsyncThunk<UserProfile, void, { rejectValue: string }>(
  "auth/profile",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchProfile();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateProfileThunk = createAsyncThunk<UserProfile, UpdateProfilePayload, { rejectValue: string }>(
  "auth/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateProfile(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const addAddressThunk = createAsyncThunk<UserProfile, AddressPayload, { rejectValue: string }>(
  "auth/addAddress",
  async (payload, { rejectWithValue }) => {
    try {
      return await addAddress(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateAddressThunk = createAsyncThunk<UserProfile, AddressPayload, { rejectValue: string }>(
  "auth/updateAddress",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateAddress(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteAddressThunk = createAsyncThunk<UserProfile, string, { rejectValue: string }>(
  "auth/deleteAddress",
  async (addressId, { rejectWithValue }) => {
    try {
      return await deleteAddress(addressId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      tokenStorage.clear();
    },
    setToken: (state, action: PayloadAction<string | null>) => {
      state.token = action.payload;
      if (action.payload) {
        tokenStorage.set(action.payload);
      } else {
        tokenStorage.clear();
      }
    }
  },
  extraReducers: (builder) => {
    const handlePending = (state: AuthState) => {
      state.loading = true;
      state.error = null;
    };
    const handleRejected = (state: AuthState, action: { payload?: string }) => {
      state.loading = false;
      state.error = action.payload ?? "Unexpected error";
    };

    builder
      .addCase(registerThunk.pending, handlePending)
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        tokenStorage.set(action.payload.token);
      })
      .addCase(registerThunk.rejected, handleRejected)
      .addCase(loginThunk.pending, handlePending)
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        tokenStorage.set(action.payload.token);
      })
      .addCase(loginThunk.rejected, handleRejected)
      .addCase(fetchProfileThunk.pending, handlePending)
      .addCase(fetchProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(fetchProfileThunk.rejected, handleRejected)
      .addCase(updateProfileThunk.pending, handlePending)
      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateProfileThunk.rejected, handleRejected)
      .addCase(addAddressThunk.pending, handlePending)
      .addCase(addAddressThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(addAddressThunk.rejected, handleRejected)
      .addCase(updateAddressThunk.pending, handlePending)
      .addCase(updateAddressThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateAddressThunk.rejected, handleRejected)
      .addCase(deleteAddressThunk.pending, handlePending)
      .addCase(deleteAddressThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(deleteAddressThunk.rejected, handleRejected);
  }
});

export const { logout, setToken } = authSlice.actions;
export default authSlice.reducer;
