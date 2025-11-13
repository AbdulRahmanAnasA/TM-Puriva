import apiClient from "../../services/apiClient";
import type { Address, AuthResponse, UserProfile } from "../../types";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  password?: string;
}

export interface AddressPayload extends Omit<Address, "_id"> {
  _id?: string;
}

export const registerUser = async (payload: RegisterPayload): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>("/auth/register", payload);
  return data;
};

export const loginUser = async (payload: LoginPayload): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
  return data;
};

export const fetchProfile = async (): Promise<UserProfile> => {
  const { data } = await apiClient.get<UserProfile>("/users/me");
  return data;
};

export const updateProfile = async (payload: UpdateProfilePayload): Promise<UserProfile> => {
  const { data } = await apiClient.put<UserProfile>("/users/me", payload);
  return data;
};

export const addAddress = async (payload: AddressPayload): Promise<UserProfile> => {
  const { data } = await apiClient.post<UserProfile>("/users/addresses", payload);
  return data;
};

export const updateAddress = async (payload: AddressPayload): Promise<UserProfile> => {
  const { data } = await apiClient.put<UserProfile>(`/users/addresses/${payload._id}`, payload);
  return data;
};

export const deleteAddress = async (addressId: string): Promise<UserProfile> => {
  const { data } = await apiClient.delete<UserProfile>(`/users/addresses/${addressId}`);
  return data;
};
