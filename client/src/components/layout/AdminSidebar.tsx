import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-primary text-white"
      : "text-slate-600 hover:bg-primary/10"
  }`;

const AdminSidebar = () => (
  <aside className="w-full max-w-xs border-r border-emerald-100 bg-white p-4">
    <h2 className="mb-4 text-lg font-semibold text-slate-900">Admin Dashboard</h2>
    <nav className="space-y-2">
      <NavLink to="/admin" end className={linkClass}>
        Overview
      </NavLink>
      <NavLink to="/admin/products" className={linkClass}>
        Products
      </NavLink>
      <NavLink to="/admin/orders" className={linkClass}>
        Orders
      </NavLink>
      <NavLink to="/admin/users" className={linkClass}>
        Users
      </NavLink>
    </nav>
  </aside>
);

export default AdminSidebar;
