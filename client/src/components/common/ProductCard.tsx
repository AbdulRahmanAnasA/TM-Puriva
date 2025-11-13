import { Link } from "react-router-dom";

import { formatCurrency, truncate } from "../../utils/format";
import type { Product } from "../../types";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

const ProductCard = ({ product, onAddToCart }: ProductCardProps) => (
  <div className="flex h-full flex-col rounded-lg border border-emerald-100 bg-white shadow-sm transition hover:shadow-lg">
    <Link to={`/products/${product._id}`} className="aspect-square overflow-hidden rounded-t-lg bg-slate-100">
      <img src={product.image} alt={product.title} className="h-full w-full object-cover transition-transform duration-200 hover:scale-105" />
    </Link>
    <div className="flex flex-1 flex-col gap-3 p-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">{product.category}</p>
        <Link to={`/products/${product._id}`} className="text-lg font-semibold text-slate-900">
          {product.title}
        </Link>
        <p className="text-sm text-slate-600">{truncate(product.description, 100)}</p>
      </div>
      <div className="mt-auto flex items-center justify-between">
        <span className="text-xl font-bold text-secondary">{formatCurrency(product.price)}</span>
        <button
          type="button"
          onClick={() => onAddToCart?.(product)}
          className="rounded-md border border-primary-dark bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:border-primary-dark/60 disabled:bg-primary-dark/60"
          disabled={product.stock <= 0}
        >
          {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </div>
  </div>
);

export default ProductCard;
