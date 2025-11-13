import { useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { addToCart } from "../features/cart/cartSlice";
import { fetchProductsThunk } from "../features/products/productSlice";
import Loader from "../components/common/Loader";
import ProductCard from "../components/common/ProductCard";

const Home = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProductsThunk({ page: 1, pageSize: 8 }));
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const highlights = [
    {
      title: "Coconut Oil",
      description: "Cold pressed தேங்காய் எண்ணெய் packed with MCTs to enhance immunity, digestion, and luscious sheen.",
    },
    {
      title: "Groundnut Oil",
      description: "Stone chekku கடலை எண்ணெய் brimming with MUFA to protect heart health and elevate every stir-fry.",
    },
    {
      title: "Gingelly Oil",
      description: "மணமாரும் நல்வெண்ணெய் rich in antioxidants, perfect for kootu, thokku, and traditional ayurvedic massage.",
    },
  ];

  const commitments = [
    "No heat, no chemicals — we retain vitamins, aroma, and flavour.",
    "Seed sourcing directly from partner farms within 150 km.",
    "Lab-tested batches with transparent QR-coded traceability.",
  ];

  return (
    <div className="space-y-12">
      <section className="grid gap-8 rounded-3xl border border-primary-dark/40 bg-gradient-to-r from-primary to-secondary px-8 py-16  shadow-xl md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <p className="inline-flex items-center rounded-full bg-white/45 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em]">
            Purivaa • Cold Pressed Oils
          </p>
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">பாரம்பரிய செக்கு எண்ணெய், delivered fresh to your kitchen.</h1>
          <p className="text-base ">
            Experience the true taste of Tamil Nadu with oils pressed under 45°C. From breakfast dosai to festive sweets, Purivaa keeps families healthy with pure,
            aromatic oils.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/products" className="rounded-md bg-white px-6 py-3 text-sm font-semibold text-primary transition hover:bg-white/90">
              Shop Core Oils
            </Link>
            <Link to="/about" className="rounded-md border border-primary-dark px-6 py-3 text-sm font-semibold transition hover:bg-primary/10">
              Our Story
            </Link>
          </div>
        </div>
        <div className="relative flex items-center justify-center">
          <div className="h-60 w-60 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-48 w-48 rounded-full border-4 border-dashed border-white/70" />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Our Core Oils</h2>
            <p className="text-sm text-slate-600">Pressed in small batches and shipped within 48 hours.</p>
          </div>
          <Link to="/products" className="text-sm font-semibold text-primary hover:text-primary-dark">
            View all products
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {highlights.map((highlight) => (
            <div key={highlight.title} className="rounded-2xl border border-emerald-100 bg-surface p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-primary">{highlight.title}</h3>
              <p className="mt-3 text-sm text-slate-600">{highlight.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-8 md:grid-cols-[1fr_1.1fr]">
        <div className="rounded-3xl border border-primary-light/40 bg-primary/10 p-8">
          <h2 className="text-2xl font-semibold text-primary">The Purivaa Promise</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {commitments.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center rounded-md border border-primary-dark bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
          >
            Partner With Us
          </Link>
        </div>
        <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-slate-900">Featured Products</h2>
            <span className="text-xs uppercase tracking-wide text-primary">Freshly bottled</span>
          </div>
          {loading ? (
            <Loader />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
              {items.slice(0, 4).map((product) => (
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
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
