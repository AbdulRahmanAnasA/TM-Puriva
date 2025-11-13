import { useEffect } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { addToCart } from "../features/cart/cartSlice";
import { clearSelected, fetchProductThunk } from "../features/products/productSlice";
import Loader from "../components/common/Loader";
import { formatCurrency } from "../utils/format";

const ProductDetail = () => {
  const { productId } = useParams<{ productId: string }>();
  const dispatch = useAppDispatch();
  const { selected: product, loading, error } = useAppSelector((state) => state.products);

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductThunk(productId));
    }
    return () => {
      dispatch(clearSelected());
    };
  }, [dispatch, productId]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  if (loading || !product) {
    return <Loader />;
  }

  return (
    <div className="grid gap-12 md:grid-cols-2">
      <div className="overflow-hidden rounded-2xl bg-white shadow">
        <img src={product.image} alt={product.title} className="h-full w-full object-cover" />
      </div>
      <div className="space-y-6">
        <p className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          {product.category}
        </p>
        <h1 className="text-3xl font-bold text-slate-900">{product.title}</h1>
        <p className="text-lg text-slate-600">{product.description}</p>
        <div className="flex items-center gap-4">
          <span className="text-3xl font-bold text-secondary">{formatCurrency(product.price)}</span>
          <span className="rounded-full bg-slate-100 px-4 py-1 text-sm text-slate-600">
            Stock: {product.stock}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            dispatch(addToCart(product));
            toast.success("Added to cart");
          }}
          className="rounded-md border border-primary-dark bg-primary px-6 py-3 text-sm font-semibold hover:bg-primary-dark disabled:cursor-not-allowed disabled:border-primary-dark/60 disabled:bg-primary-dark/60"
          disabled={product.stock <= 0}
        >
          {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-2 text-lg font-semibold text-slate-900">Product details</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
            <li>Category: {product.category}</li>
            <li>ID: {product._id}</li>
            <li>Updated: {product.updatedAt ? new Date(product.updatedAt).toLocaleDateString() : "N/A"}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
