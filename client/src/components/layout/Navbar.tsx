import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { logout } from "../../features/auth/authSlice";
import { clearCart } from "../../features/cart/cartSlice";
import { tokenStorage } from "../../utils/storage";

const Navbar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((state) => state.auth);
  const { totalItems } = useAppSelector((state) => state.cart);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    tokenStorage.clear();
    navigate("/");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive ? "bg-primary text-white" : "text-slate-700 hover:bg-primary/10"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-bold text-primary">
            Purivaa Oils
          </Link>
          <div className="hidden items-center gap-2 lg:flex">
            <NavLink to="/products" className={navLinkClass}>
              Products
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
            {token && (
              <>
                <NavLink to="/orders" className={navLinkClass}>
                  Orders
                </NavLink>
                <NavLink to="/profile" className={navLinkClass}>
                  Profile
                </NavLink>
              </>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </div>
        </div>
        <div className="hidden items-center gap-6 lg:flex">
          <NavLink to="/cart" className={navLinkClass}>
            Cart
            {totalItems > 0 && (
              <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs text-white">{totalItems}</span>
            )}
          </NavLink>
          {!token ? (
            <div className="flex items-center gap-2">
              <NavLink to="/auth/login" className={navLinkClass}>
                Login
              </NavLink>
              <NavLink to="/auth/register" className={navLinkClass}>
                Sign Up
              </NavLink>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              className="rounded-md border border-primary-dark bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              Logout
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-emerald-100 text-slate-700 lg:hidden"
        >
          <span className="sr-only">Toggle navigation</span>
          ☰
        </button>
      </nav>
      {isMobileOpen && (
        <div className="border-t border-emerald-100 bg-white lg:hidden">
          <div className="space-y-2 px-4 py-3">
            <NavLink to="/products" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
              Products
            </NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
              Contact
            </NavLink>
            {token && (
              <>
                <NavLink to="/orders" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
                  Orders
                </NavLink>
                <NavLink to="/profile" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
                  Profile
                </NavLink>
              </>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
                Admin
              </NavLink>
            )}
            <NavLink to="/cart" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
              Cart
              {totalItems > 0 && (
                <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs text-white">{totalItems}</span>
              )}
            </NavLink>
            {!token ? (
              <>
                <NavLink to="/auth/login" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
                  Login
                </NavLink>
                <NavLink to="/auth/register" className={navLinkClass} onClick={() => setIsMobileOpen(false)}>
                  Sign Up
                </NavLink>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  setIsMobileOpen(false);
                }}
                className="w-full rounded-md border border-primary-dark bg-primary px-4 py-2 text-sm font-semibold text-white"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
