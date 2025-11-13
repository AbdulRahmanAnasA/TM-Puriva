import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { clearCart } from "../features/cart/cartSlice";
import { createPaymentOrderThunk, verifyPaymentThunk } from "../features/orders/ordersSlice";
import { formatCurrency } from "../utils/format";
import { loadRazorpay } from "../utils/razorpay";

const Checkout = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, subtotal } = useAppSelector((state) => state.cart);
  const { user } = useAppSelector((state) => state.auth);
  const { loading } = useAppSelector((state) => state.orders);
  const [selectedAddressId, setSelectedAddressId] = useState(user?.addresses.find((address) => address.isDefault)?._id ?? user?.addresses[0]?._id ?? "");
  const shipping = subtotal > 0 ? 10 : 0;
  const total = subtotal + shipping;

  const selectedAddress = useMemo(
    () => user?.addresses.find((address) => address._id === selectedAddressId),
    [user, selectedAddressId]
  );

  if (!items.length) {
    return (
      <div className="rounded-xl border border-dashed border-primary bg-white p-12 text-center">
        <h2 className="text-2xl font-semibold text-slate-900">No items to checkout</h2>
        <p className="mt-2 text-slate-600">Add products to your cart before checking out.</p>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedAddressId) {
      toast.error("Select a shipping address");
      return;
    }

    const basePayload = {
      items: items.map((item) => ({ productId: item.product._id, quantity: item.quantity })),
      shippingAddressId: selectedAddressId,
      shippingFee: shipping,
      paymentMethod: "razorpay" as const
    };

    const paymentOrderAction = await dispatch(createPaymentOrderThunk(basePayload));

    if (!createPaymentOrderThunk.fulfilled.match(paymentOrderAction)) {
      if (paymentOrderAction.payload) {
        toast.error(paymentOrderAction.payload);
      } else {
        toast.error("Unable to initiate payment. Please try again.");
      }
      return;
    }

    const paymentOrder = paymentOrderAction.payload;
    const scriptLoaded = await loadRazorpay();
    if (!scriptLoaded || !window.Razorpay) {
      toast.error("Unable to load Razorpay checkout.");
      return;
    }

    const razorpay = new window.Razorpay({
      key: paymentOrder.key,
      amount: paymentOrder.amount,
      currency: paymentOrder.currency,
      name: "Purivaa Cold Pressed Oils",
      description: "Order payment",
      order_id: paymentOrder.razorpayOrderId,
      prefill: {
        name: user?.name ?? "",
        email: user?.email ?? "",
        contact: selectedAddress?.phone ?? ""
      },
      notes: {
        shippingAddressId
      },
      theme: {
        color: "#0f766e"
      },
      handler: async (response) => {
        const verificationAction = await dispatch(
          verifyPaymentThunk({
            ...basePayload,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            amount: paymentOrder.amount,
            receipt: paymentOrder.receipt
          })
        );

        if (verifyPaymentThunk.fulfilled.match(verificationAction)) {
          toast.success("Payment successful. Order placed!");
          dispatch(clearCart());
          navigate("/orders");
        } else if (verificationAction.payload) {
          toast.error(verificationAction.payload);
        } else {
          toast.error("Payment verification failed.");
        }
      },
      modal: {
        ondismiss: () => {
          toast.error("Payment was cancelled.");
        }
      }
    });

    razorpay.on("payment.failed", (response: unknown) => {
      const description =
        (response as { error?: { description?: string } })?.error?.description ?? "Payment failed.";
      toast.error(description);
    });

    razorpay.open();
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-6">
        <section className="rounded-xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Shipping Address</h2>
          {user?.addresses?.length ? (
            <div className="mt-4 space-y-4">
              {user.addresses.map((address) => (
                <label key={address._id} className="flex cursor-pointer gap-3 rounded-lg border border-emerald-100 p-4 hover:border-primary">
                  <input
                    type="radio"
                    name="address"
                    value={address._id}
                    checked={selectedAddressId === address._id}
                    onChange={() => setSelectedAddressId(address._id ?? "")}
                  />
                  <div>
                    <p className="font-semibold text-slate-900">{address.street}</p>
                    <p className="text-sm text-slate-600">{address.city}, {address.state}, {address.postalCode}</p>
                    <p className="text-sm text-slate-600">{address.country}</p>
                    <p className="text-sm text-slate-600">Phone: {address.phone}</p>
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">Add an address from your profile before checking out.</p>
          )}
        </section>

        <section className="rounded-xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Order Items</h2>
          <div className="mt-4 space-y-4">
            {items.map(({ product, quantity }) => (
              <div key={product._id} className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{product.title}</p>
                  <p className="text-sm text-slate-600">Qty: {quantity}</p>
                </div>
                <span className="font-semibold text-secondary">{formatCurrency(product.price * quantity)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Summary</h2>
        <div className="mt-4 space-y-3 text-sm text-slate-600">
          <div className="flex items-center justify-between">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-900">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Shipping</span>
            <span className="font-semibold text-slate-900">{formatCurrency(shipping)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-emerald-100 pt-3 text-base font-semibold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
        <button
          type="submit"
          className="mt-6 w-full rounded-md  bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:border-primary-dark/60 disabled:bg-primary-dark/60"
          disabled={loading || !user?.addresses?.length}
        >
          {loading ? "Processing..." : "Place Order"}
        </button>
      </aside>
    </form>
  );
};

export default Checkout;
