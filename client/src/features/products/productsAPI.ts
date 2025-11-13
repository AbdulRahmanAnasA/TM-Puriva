import apiClient from "../../services/apiClient";
import type { PaginatedResponse, Product } from "../../types";


export interface ProductQueryParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  pageSize?: number;
  sort?: "price_asc" | "price_desc" | "newest";
}

export type ProductPayload = Omit<Product, "_id" | "createdAt" | "updatedAt">;

export const getProducts = async (params?: ProductQueryParams) => {
  const { data } = await apiClient.get<PaginatedResponse<Product>>("/products", {
    params
  });
  return data;
};

export const getProduct = async (productId: string) => {
  const { data } = await apiClient.get<Product>(`/products/${productId}`);
  return data;
};

export const createProduct = async (payload: ProductPayload) => {
  const { data } = await apiClient.post<Product>("/products", payload);
  return data;
};

export const updateProduct = async (productId: string, payload: Partial<ProductPayload>) => {
  const { data } = await apiClient.put<Product>(`/products/${productId}`, payload);
  return data;
};

export const deleteProduct = async (productId: string) => {
  await apiClient.delete(`/products/${productId}`);
  return productId;
};
