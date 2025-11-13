export type Role = "user" | "admin";

export interface Address {
  _id?: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault?: boolean;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: Role;
  addresses: Address[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
}

export interface PaymentDetails {
  gateway: string;
  status: string;
  orderId?: string;
  paymentId?: string;
  signature?: string;
  receipt?: string;
  amount?: number;
  notes?: Record<string, unknown>;
}

export interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  itemsTotal: number;
  shippingFee: number;
  totalAmount: number;
  status: "pending" | "processing" | "completed" | "cancelled" | "shipped" | "delivered";
  shippingAddress: Address;
  paymentMethod?: string;
  payment?: PaymentDetails | null;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string>;
}

export interface PaymentOrderPreview {
  items: OrderItem[];
  itemsTotal: number;
  shippingFee: number;
  totalAmount: number;
  shippingAddress: Address;
}

export interface CreatePaymentOrderResponse {
  key: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  amountDue?: number;
  receipt?: string;
  order: PaymentOrderPreview;
}
