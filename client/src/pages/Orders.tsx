import { useEffect } from "react";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { fetchUserOrdersThunk } from "../features/orders/ordersSlice";
import Loader from "../components/common/Loader";
import { formatCurrency } from "../utils/format";

const Orders = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchUserOrdersThunk());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  if (loading) {
    return <Loader />;
  }

  if (!items.length) {
    return (
      <div className="rounded-xl border border-dashed border-primary bg-white p-12 text-center">
        <h2 className="text-2xl font-semibold text-slate-900">No orders yet</h2>
        <p className="mt-2 text-slate-600">Browse products and place your first order.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {items.map((order) => (
        <div key={order._id} className="rounded-xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-slate-500">Order ID</p>
              <p className="font-semibold text-slate-900">{order._id}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Placed on</p>
              <p className="font-semibold text-slate-900">{new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Status</p>
              <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold capitalize text-primary">
                {order.status}
              </span>
            </div>
            <div>
              <p className="text-sm text-slate-500">Total</p>
              <p className="text-lg font-semibold text-secondary">{formatCurrency(order.totalAmount)}</p>
            </div>
          </div>
          <div className="mt-4 border-t border-emerald-100 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">Items</h3>
            <ul className="mt-2 space-y-2 text-sm text-slate-600">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center justify-between">
                  <span>
                    {item.title} × {item.quantity}
                  </span>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Orders;
