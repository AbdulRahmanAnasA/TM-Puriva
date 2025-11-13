import { FormEvent, useState } from "react";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  addAddressThunk,
  deleteAddressThunk,
  updateAddressThunk,
  updateProfileThunk
} from "../features/auth/authSlice";

const Profile = () => {
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);

  const [profileForm, setProfileForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? ""
  });

  const [addressForm, setAddressForm] = useState({
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    phone: ""
  });

  if (!user) {
    return null;
  }

  const handleProfileSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await dispatch(updateProfileThunk(profileForm));
    if (updateProfileThunk.fulfilled.match(result)) {
      toast.success("Profile updated");
    } else {
      toast.error(result.payload ?? "Failed to update profile");
    }
  };

  const handleAddressSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await dispatch(addAddressThunk(addressForm));
    if (addAddressThunk.fulfilled.match(result)) {
      toast.success("Address added");
      setAddressForm({ street: "", city: "", state: "", postalCode: "", country: "", phone: "" });
    } else {
      toast.error(result.payload ?? "Failed to add address");
    }
  };

  const handleSetDefault = async (addressId?: string) => {
    if (!addressId) return;
    const target = user.addresses.find((address) => address._id === addressId);
    if (!target) return;
    const result = await dispatch(updateAddressThunk({ ...target, isDefault: true }));
    if (updateAddressThunk.fulfilled.match(result)) {
      toast.success("Default address updated");
    } else {
      toast.error(result.payload ?? "Failed to update address");
    }
  };

  const handleDeleteAddress = async (addressId?: string) => {
    if (!addressId) return;
    const result = await dispatch(deleteAddressThunk(addressId));
    if (deleteAddressThunk.fulfilled.match(result)) {
      toast.success("Address removed");
    } else {
      toast.error(result.payload ?? "Failed to remove address");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Profile Information</h2>
        <form onSubmit={handleProfileSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600">Name</label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(event) => setProfileForm((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-1 w-full rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Email</label>
            <input
              type="email"
              value={profileForm.email}
              onChange={(event) => setProfileForm((prev) => ({ ...prev, email: event.target.value }))}
              className="mt-1 w-full rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-md border border-primary-dark bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:border-primary-dark/60 disabled:bg-primary-dark/60"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Add Address</h2>
        <form onSubmit={handleAddressSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Street"
            value={addressForm.street}
            onChange={(event) => setAddressForm((prev) => ({ ...prev, street: event.target.value }))}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none md:col-span-2"
            required
          />
          <input
            type="text"
            placeholder="City"
            value={addressForm.city}
            onChange={(event) => setAddressForm((prev) => ({ ...prev, city: event.target.value }))}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
            required
          />
          <input
            type="text"
            placeholder="State"
            value={addressForm.state}
            onChange={(event) => setAddressForm((prev) => ({ ...prev, state: event.target.value }))}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
            required
          />
          <input
            type="text"
            placeholder="Postal Code"
            value={addressForm.postalCode}
            onChange={(event) => setAddressForm((prev) => ({ ...prev, postalCode: event.target.value }))}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
            required
          />
          <input
            type="text"
            placeholder="Country"
            value={addressForm.country}
            onChange={(event) => setAddressForm((prev) => ({ ...prev, country: event.target.value }))}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
            required
          />
          <input
            type="tel"
            placeholder="Phone"
            value={addressForm.phone}
            onChange={(event) => setAddressForm((prev) => ({ ...prev, phone: event.target.value }))}
            className="rounded-md border border-slate-200 px-4 py-2 focus:border-primary focus:outline-none"
            required
          />
          <button
            type="submit"
            className="md:col-span-2 rounded-md border border-primary-dark bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:border-primary-dark/60 disabled:bg-primary-dark/60"
            disabled={loading}
          >
            {loading ? "Adding..." : "Add Address"}
          </button>
        </form>
      </section>

      <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Saved Addresses</h2>
        {user.addresses.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {user.addresses.map((address) => (
              <div key={address._id} className="rounded-lg border border-slate-200 p-4">
                <p className="font-semibold text-slate-900">{address.street}</p>
                <p className="text-sm text-slate-600">{address.city}, {address.state}, {address.postalCode}</p>
                <p className="text-sm text-slate-600">{address.country}</p>
                <p className="text-sm text-slate-600">Phone: {address.phone}</p>
                <div className="mt-3 flex items-center gap-3">
                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(address._id)}
                      className="rounded-md bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(address._id)}
                    className="rounded-md bg-red-100 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
                {address.isDefault && <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-primary">Default</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-600">No addresses saved yet.</p>
        )}
      </section>
    </div>
  );
};

export default Profile;
