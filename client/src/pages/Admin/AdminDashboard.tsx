import { useEffect } from "react";
import { Link } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchAllOrdersThunk } from "../../features/orders/ordersSlice";
import { fetchProductsThunk } from "../../features/products/productSlice";
import AdminSidebar from "../../components/layout/AdminSidebar";

const AdminDashboard = () => {
  const dispatch = useAppDispatch();
  const { items: products } = useAppSelector((state) => state.products);
  const { adminItems: orders } = useAppSelector((state) => state.orders);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchProductsThunk({ page: 1, pageSize: 100 }));
    if (user?.role === "admin") {
      dispatch(fetchAllOrdersThunk());
    }
  }, [dispatch, user?.role]);

  return (
    <div className="flex gap-6">
      <AdminSidebar />
      <div className="flex-1 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Welcome back, {user?.name}</h1>
          <p className="mt-1 text-sm text-slate-600">Here is an overview of your store performance.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total Products</p>
            <p className="text-3xl font-bold text-slate-900">{products.length}</p>
            <Link to="/admin/products" className="mt-4 inline-block text-sm font-semibold text-primary">
              Manage products
            </Link>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Orders</p>
            <p className="text-3xl font-bold text-slate-900">{orders.length}</p>
            <Link to="/admin/orders" className="mt-4 inline-block text-sm font-semibold text-primary">
              View orders
            </Link>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Customers</p>
            <p className="text-3xl font-bold text-slate-900">--</p>
            <Link to="/admin/users" className="mt-4 inline-block text-sm font-semibold text-primary">
              Manage users
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
