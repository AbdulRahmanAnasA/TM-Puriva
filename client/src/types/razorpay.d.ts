interface RazorpayPrefill {
  name?: string;
  email?: string;
  contact?: string;
}

interface RazorpayModalOptions {
  ondismiss?: () => void;
}

interface RazorpayThemeOptions {
  color?: string;
}

interface RazorpayOptions {
  key: string;
  amount: string | number;
  currency: string;
  name?: string;
  description?: string;
  image?: string;
  order_id: string;
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  prefill?: RazorpayPrefill;
  notes?: Record<string, string>;
  theme?: RazorpayThemeOptions;
  modal?: RazorpayModalOptions;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", handler: (response: unknown) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export {};




