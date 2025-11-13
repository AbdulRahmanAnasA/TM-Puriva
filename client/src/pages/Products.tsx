import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { addToCart } from "../features/cart/cartSlice";
import { fetchProductsThunk, setPagination } from "../features/products/productSlice";
import Loader from "../components/common/Loader";
import ProductCard from "../components/common/ProductCard";

const Products = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error, page, pageSize, total } = useAppSelector((state) => state.products);

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<"price_asc" | "price_desc" | "newest" | "">("");

  useEffect(() => {
    dispatch(
      fetchProductsThunk({
        page,
        pageSize,
        search: searchQuery || undefined,
        category: category || undefined,
        sort: sort || undefined
      })
    );
  }, [dispatch, page, pageSize, searchQuery, category, sort]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const totalPages = Math.ceil(total / pageSize) || 1;

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setSearchQuery(searchInput.trim());
    dispatch(setPagination({ page: 1, pageSize }));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <form className="grid gap-4 md:grid-cols-4" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search products"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
          />
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              dispatch(setPagination({ page: 1, pageSize }));
            }}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
          >
            <option value="">All categories</option>
            <option value="electronics">Electronics</option>
            <option value="fashion">Fashion</option>
            <option value="beauty">Beauty</option>
            <option value="home">Home & Living</option>
            <option value="sports">Sports</option>
          </select>
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as typeof sort);
              dispatch(setPagination({ page: 1, pageSize }));
            }}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
          >
            <option value="">Sort by</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
          <button type="submit" className="rounded-md border border-primary-dark bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-dark">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <>
          <p className="text-sm text-slate-600">Showing {items.length} of {total} products</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={(selected) => {
                  dispatch(addToCart(selected));
                  toast.success(`${selected.title} added to cart`);
                }}
              />
            ))}
          </div>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => dispatch(setPagination({ page: Math.max(1, page - 1), pageSize }))}
              disabled={page === 1}
              className="rounded-md border border-primary-dark/40 bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-slate-600">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => dispatch(setPagination({ page: Math.min(totalPages, page + 1), pageSize }))}
              disabled={page === totalPages}
              className="rounded-md border border-primary-dark/40 bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Products;
