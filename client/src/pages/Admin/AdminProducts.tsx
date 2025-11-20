import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  createProductThunk,
  deleteProductThunk,
  fetchProductsThunk,
  updateProductThunk
} from "../../features/products/productSlice";
import AdminSidebar from "../../components/layout/AdminSidebar";
import { formatCurrency } from "../../utils/format";

const emptyForm = {
  title: "",
  description: "",
  price: 0,
  category: "",
  stock: 0,
  image: ""
};

const AdminProducts = () => {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((state) => state.products);
  useEffect(() => {
    dispatch(fetchProductsThunk({ page: 1, pageSize: 100 }));
  }, [dispatch]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.title || !form.category || !form.image) {
      toast.error("Fill in all required fields");
      return;
    }

    if (editingId) {
      const result = await dispatch(updateProductThunk({ productId: editingId, payload: form }));
      if (updateProductThunk.fulfilled.match(result)) {
        toast.success("Product updated");
        setEditingId(null);
        setForm(emptyForm);
      } else {
        toast.error(result.payload ?? "Failed to update product");
      }
    } else {
      const result = await dispatch(createProductThunk(form));
      if (createProductThunk.fulfilled.match(result)) {
        toast.success("Product created");
        setForm(emptyForm);
      } else {
        toast.error(result.payload ?? "Failed to create product");
      }
    }
  };

  const handleEdit = (productId: string) => {
    const product = items.find((item) => item._id === productId);
    if (!product) return;
    setEditingId(productId);
    setForm({
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image
    });
  };

  const handleDelete = async (productId: string) => {
    const result = await dispatch(deleteProductThunk(productId));
    if (deleteProductThunk.fulfilled.match(result)) {
      toast.success("Product removed");
      dispatch(fetchProductsThunk({ page: 1, pageSize: 100 }));
    } else {
      toast.error(result.payload ?? "Failed to delete product");
    }
  };

  return (
    <div className="flex gap-6">
      <AdminSidebar />
      <div className="flex-1 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">{editingId ? "Edit Product" : "Add Product"}</h2>
          <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
            <input
              type="text"
              placeholder="Title"
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none md:col-span-2"
              required
            />
            <input
              type="text"
              placeholder="Category"
              value={form.category}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
              className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
              required
            />
          

<div className="w-full">
  <input
    type="file"
    accept="image/*"
    onChange={(event) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const fileReader = new FileReader();
      fileReader.onload = () => {
        setForm((prev) => ({ ...prev, image: fileReader.result as string }));
      };
      fileReader.readAsDataURL(file);
    }}
    className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700
               file:mr-4 file:rounded-md file:border file:border-slate-300 file:bg-slate-100
               file:px-4 file:py-2 file:text-sm file:text-slate-700
               hover:file:bg-slate-200 focus:outline-none focus:border-primary"
    required
  />
</div>


            <input
              type="number"
              placeholder="Price"
              value={form.price}
              onChange={(event) => setForm((prev) => ({ ...prev, price: Number(event.target.value) }))}
              className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
              min={0}
              step="0.01"
              required
            />
            <input
              type="number"
              placeholder="Stock"
              value={form.stock}
              onChange={(event) => setForm((prev) => ({ ...prev, stock: Number(event.target.value) }))}
              className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
              min={0}
              required
            />
            <textarea
              placeholder="Description"
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              className="md:col-span-2 h-28 rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
              required
            />
            <div className="md:col-span-2 flex items-center gap-3">
              <button
                type="submit"
                className="rounded-md border border-primary-dark bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:border-primary-dark/60 disabled:bg-primary-dark/60"
                disabled={loading}
              >
                {loading ? "Saving..." : editingId ? "Save Changes" : "Create Product"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="rounded-md border border-primary-dark/40 bg-surface px-6 py-2 text-sm font-semibold text-black hover:bg-primary/10"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Products</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Title</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Category</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Price</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Stock</th>
                  <th className="px-4 py-2 text-right font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((product) => (
                  <tr key={product._id}>
                    <td className="px-4 py-2 font-medium text-slate-900">{product.title}</td>
                    <td className="px-4 py-2 text-slate-600">{product.category}</td>
                    <td className="px-4 py-2 text-slate-600">{formatCurrency(product.price)}</td>
                    <td className="px-4 py-2 text-slate-600">{product.stock}</td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(product._id)}
                          className="text-sm font-semibold text-primary hover:text-primary-dark"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          className="text-sm font-semibold text-red-500 hover:text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;
