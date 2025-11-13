import { useEffect } from "react";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  fetchAllOrdersThunk,
  updateOrderStatusThunk
} from "../../features/orders/ordersSlice";
import AdminSidebar from "../../components/layout/AdminSidebar";
import { formatCurrency } from "../../utils/format";

const AdminOrders = () => {
  const dispatch = useAppDispatch();
  const { adminItems, loading, error } = useAppSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchAllOrdersThunk());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleStatusChange = async (orderId: string, status: "pending" | "processing" | "completed" | "cancelled") => {
    const result = await dispatch(updateOrderStatusThunk({ orderId, status }));
    if (updateOrderStatusThunk.fulfilled.match(result)) {
      toast.success("Order status updated");
    } else {
      toast.error(result.payload ?? "Failed to update status");
    }
  };

  return (
    <div className="flex gap-6">
      <AdminSidebar />
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-slate-900">Manage Orders</h1>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-emerald-50 text-sm">
              <thead className="bg-surface">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Order ID</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Customer</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Total</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Status</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Items</th>
                  <th className="px-4 py-2 text-right font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {adminItems.map((order) => (
                  <tr key={order._id}>
                    <td className="px-4 py-2 font-medium text-slate-900">{order._id}</td>
                    <td className="px-4 py-2 text-slate-600">{order.userId}</td>
                    <td className="px-4 py-2 text-slate-600">{formatCurrency(order.totalAmount)}</td>
                    <td className="px-4 py-2 text-slate-600">
                      <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary">
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      <ul className="space-y-1">
                        {order.items.map((item) => (
                          <li key={item.productId}>
                            {item.title} × {item.quantity}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        {(["pending", "processing", "shipped", "delivered", "completed", "cancelled"] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => handleStatusChange(order._id, status)}
                            className={`rounded-md border px-3 py-1 text-xs font-semibold ${
                              order.status === status
                                ? "border-primary-dark bg-primary text-white"
                                : "border-primary-dark bg-surface text-black hover:bg-primary/10"
                            }`}
                            disabled={loading}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!adminItems.length && <p className="mt-4 text-sm text-slate-600">No orders found.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
