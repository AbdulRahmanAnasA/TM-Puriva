import { FormEvent } from "react";
import toast from "react-hot-toast";

const units = [
  {
    name: "Vaigai Dam Road",
    address: "Plant #1, Vaigai Dam Road, Theni District, Tamil Nadu - 625562",
    phone: "+91 97890 12345",
  },
  {
    name: "Velappar Kovil Road",
    address: "Plant #2, Velappar Kovil Road, Theni District, Tamil Nadu - 625531",
    phone: "+91 96290 34567",
  },
  {
    name: "Aandipatti",
    address: "Head Office & Packaging, Aandipatti, Tamil Nadu - 625512",
    phone: "+91 99420 56789",
  },
];

const Contact = () => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    form.reset();
    toast.success("Thanks for reaching out! Our team will respond within 24 hours.");
  };

  return (
    <div className="space-y-12">
      <section className="grid gap-8 rounded-3xl border border-primary-light/40 bg-white p-8 shadow-sm md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">Get in touch</p>
          <h1 className="text-3xl font-bold text-slate-900">We&apos;re ready to partner with you.</h1>
          <p className="text-sm text-slate-600">
            Whether you need bulk orders for hotels, retail distribution, or personalized gifting, the Purivaa team is a call away. Share your requirement and we&apos;ll
            arrange a tasting kit or factory visit.
          </p>
          <div className="rounded-2xl border border-primary-light/40 bg-primary/10 p-4 text-sm text-primary">
            <p className="font-semibold">நாங்கள் 24 மணி நேரமும் சேவை செய்கிறோம்.</p>
            <p>Quality checks, bottling, and dispatch happen round the clock to deliver fresh cold pressed oils across Tamil Nadu.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="grid gap-2">
            <label htmlFor="name" className="text-sm font-semibold text-slate-700">
              Name
            </label>
            <input
              id="name"
              name="name"
              required
              className="rounded-md border border-emerald-100 px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor="email" className="text-sm font-semibold text-slate-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="rounded-md border border-emerald-100 px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor="phone" className="text-sm font-semibold text-slate-700">
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              className="rounded-md border border-emerald-100 px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor="message" className="text-sm font-semibold text-slate-700">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              required
              className="rounded-md border border-emerald-100 px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <button
            type="submit"
            className="rounded-md border border-primary-dark bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            Submit Enquiry
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-900">Our Units</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {units.map((unit) => (
            <div key={unit.name} className="rounded-2xl border border-emerald-100 bg-surface p-5 text-sm text-slate-700">
              <p className="text-base font-semibold text-primary">{unit.name}</p>
              <p className="mt-2">{unit.address}</p>
              <p className="mt-2 font-medium">{unit.phone}</p>
              <p className="mt-2 text-xs uppercase tracking-wide text-slate-500">Walk-in tasting & B2B fulfilment</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-primary-light/40 bg-primary/10 p-6 text-sm text-primary">
          <h3 className="text-lg font-semibold">Customer Care</h3>
          <p className="mt-3">24x7 WhatsApp support: +91 75500 15577</p>
          <p className="mt-1">Logistics & dispatch: logistics@purivaa.com</p>
          <p className="mt-1">Retail distribution: channelpartners@purivaa.com</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm text-sm text-slate-600">
          <h3 className="text-lg font-semibold text-slate-900">Business Hours</h3>
          <ul className="mt-3 space-y-2">
            <li>Manufacturing & quality checks: All days • 24 hours</li>
            <li>Retail counter & factory visits: Monday - Saturday • 9 AM to 7 PM</li>
            <li>Sunday tastings by appointment only.</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default Contact;

