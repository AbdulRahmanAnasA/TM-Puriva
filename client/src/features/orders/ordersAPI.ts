import apiClient from "../../services/apiClient";
import type { CreatePaymentOrderResponse, Order } from "../../types";

export interface CreatePaymentOrderPayload {
  items: Array<{ productId: string; quantity: number }>;
  shippingAddressId: string;
  shippingFee?: number;
  paymentMethod?: string;
}

export interface VerifyPaymentPayload extends CreatePaymentOrderPayload {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  amount?: number;
  receipt?: string;
}

export interface UpdateOrderStatusPayload {
  orderId: string;
  status: Order["status"];
}

export const createPaymentOrder = async (payload: CreatePaymentOrderPayload) => {
  const { data } = await apiClient.post<CreatePaymentOrderResponse>("/payment/create-order", payload);
  return data;
};

export const verifyPayment = async (payload: VerifyPaymentPayload) => {
  const { data } = await apiClient.post<Order>("/payment/verify", payload);
  return data;
};

export const getUserOrders = async () => {
  const { data } = await apiClient.get<Order[]>("/orders/me");
  return data;
};

export const getOrders = async () => {
  const { data } = await apiClient.get<Order[]>("/orders");
  return data;
};

export const updateOrderStatus = async ({ orderId, status }: UpdateOrderStatusPayload) => {
  const { data } = await apiClient.patch<Order>(`/orders/${orderId}`, { status });
  return data;
};
