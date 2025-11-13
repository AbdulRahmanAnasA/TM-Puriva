import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { removeFromCart, updateQuantity } from "../features/cart/cartSlice";
import { formatCurrency } from "../utils/format";

const Cart = () => {
  const dispatch = useAppDispatch();
  const { items, subtotal, totalItems } = useAppSelector((state) => state.cart);

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-primary bg-white p-12 text-center">
        <h2 className="text-2xl font-semibold text-slate-900">Your cart is empty</h2>
        <p className="mt-2 text-slate-600">Browse our products to add something to your cart.</p>
        <Link to="/products" className="mt-4 inline-block rounded-md border border-primary-dark bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark">
          Shop Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-4">
        {items.map(({ product, quantity }) => (
          <div key={product._id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <img src={product.image} alt={product.title} className="h-24 w-24 rounded-lg object-cover" />
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{product.title}</h3>
                <p className="text-sm text-slate-600">{product.category}</p>
                <p className="text-sm font-semibold text-secondary">{formatCurrency(product.price)}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => dispatch(updateQuantity({ productId: product._id, quantity: quantity - 1 }))}
                  className="h-8 w-8 rounded-md border border-slate-200 text-lg"
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <input
                  type="number"
                  value={quantity}
                  min={1}
                  max={product.stock}
                  onChange={(event) => dispatch(updateQuantity({ productId: product._id, quantity: Number(event.target.value) }))}
                  className="w-16 rounded-md border border-slate-200 px-2 py-1 text-center"
                />
                <button
                  type="button"
                  onClick={() => dispatch(updateQuantity({ productId: product._id, quantity: quantity + 1 }))}
                  className="h-8 w-8 rounded-md border border-slate-200 text-lg"
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() => dispatch(removeFromCart(product._id))}
                className="text-sm font-semibold text-red-500 hover:text-red-600"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Order Summary</h2>
        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-center justify-between">
            <span>Subtotal ({totalItems} items)</span>
            <span className="font-semibold text-slate-900">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Shipping</span>
            <span className="font-semibold text-slate-900">{formatCurrency(subtotal > 0 ? 10 : 0)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(subtotal + (subtotal > 0 ? 10 : 0))}</span>
          </div>
        </div>
        <Link to="/checkout" className="mt-6 block bg-black px-6 py-3 text-center text-sm font-semibold text-white hover:bg-primary-dark">
          Proceed to Checkout
        </Link>
      </aside>
    </div>
  );
};

export default Cart;
