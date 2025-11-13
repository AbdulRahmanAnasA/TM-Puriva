import { Link } from "react-router-dom";

const milestones = [
  {
    period: "2000",
    title: "Family Beginnings",
    description:
      "Our journey started when Mr. Palanisamy launched பாரம்பரிய செக்கு எண்ணெய் தயாரிப்பு in Aandipatti, pressing oils the way our elders taught us.",
  },
  {
    period: "2017",
    title: "First Manufacturing Unit",
    description:
      "We established our flagship unit to craft தேங்காய், கடலை, நல்வெண்ணெய் through wooden and stone chekku presses, balancing purity with modern quality checks.",
  },
  {
    period: "2021 - 2023",
    title: "Scaling With Purpose",
    description:
      "Three new facilities across Theni — Vaigai Dam Road, Velappar Kovil Road, and Aandipatti — enabled 24/7 operations under the Aathirai Oils brand.",
  },
  {
    period: "Today",
    title: "Purivaa Promise",
    description:
      "Purivaa blends our heritage with transparency, serving global customers with cold pressed oils that protect heart health, immunity, and taste.",
  },
];

const values = [
  {
    title: "100% Cold Pressed",
    description: "We extract below 45°C using wooden, stone, and iron chekku presses to preserve vitamin E, antioxidants, and natural aroma.",
  },
  {
    title: "Farm-to-Bottle Traceability",
    description: "Partnerships with local farmers ensure sesame, coconut, and groundnut seeds are sourced responsibly and traced batch by batch.",
  },
  {
    title: "Quality First",
    description: "Every batch undergoes microbial, moisture, and FFA testing before bottling in food-grade glass or pouches.",
  },
];

const About = () => (
  <div className="space-y-12">
    <section className="grid gap-8 rounded-3xl border border-primary-light/40 bg-gradient-to-r from-primary/90 to-secondary/90 px-8 py-16 shadow-xl md:grid-cols-[1.2fr_1fr]">
      <div className="space-y-6">
        <p className="inline-flex items-center rounded-full bg-white/15 px-4 py-1 text-sm font-semibold uppercase tracking-[0.3em]">புரிவா • PURIVAA</p>
        <h1 className="text-4xl font-bold leading-tight md:text-5xl">Crafting cold pressed oils that honour Tamil Nadu&apos;s heritage.</h1>
        <p className="text-base ">
          From village chekku presses to a modern food-tech facility, Purivaa keeps தாயாரின் சமையல் சுவை alive. We specialise in Coconut, Groundnut,
          and Gingelly oils — nourishing families with natural nutrients, aroma, and authenticity.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link to="/products" className="rounded-md bg-white px-6 py-3 text-sm font-semibold text-primary transition hover:bg-white/90">
            Browse Products
          </Link>
          <Link to="/contact" className="rounded-md border border-black px-6 py-3 text-sm font-semibold  transition hover:bg-white/10">
            Visit Our Units
          </Link>
        </div>
      </div>
      <div className="flex items-center justify-center">
        <div className="relative flex h-64 w-64 items-center justify-center rounded-full bg-white/10">
          <div className="h-52 w-52 rounded-full border-4 border-dashed border-white/70" />
          <div className="absolute inset-8 rounded-full bg-white/15 shadow-inner backdrop-blur-sm" />
        </div>
      </div>
    </section>

    <section className="grid gap-6 md:grid-cols-3">
      {values.map((value) => (
        <div key={value.title} className="rounded-2xl border border-primary-light/40 bg-surface p-6 shadow-sm backdrop-blur">
          <h3 className="text-lg font-semibold text-primary">{value.title}</h3>
          <p className="mt-3 text-sm text-slate-600">{value.description}</p>
        </div>
      ))}
    </section>

    <section className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
      <h2 className="text-2xl font-semibold text-slate-900">Milestones</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {milestones.map((item) => (
          <div key={item.period} className="rounded-2xl border border-emerald-100 bg-surface p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">{item.period}</p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-3 text-sm text-slate-600">{item.description}</p>
          </div>
        ))}
      </div>
    </section>

    <section className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
      <div className="rounded-3xl border border-primary-light/40 bg-primary/10 p-8">
        <h2 className="text-2xl font-semibold text-primary">Sustainability & Community</h2>
        <ul className="mt-4 space-y-3 text-sm text-slate-600">
          <li>• Zero heat extraction ensures lower energy consumption and reduces carbon footprint.</li>
          <li>• Seed cakes are repurposed as organic cattle feed and bio-fertilizer for partner farms.</li>
          <li>• Local women-led self-help groups manage packaging and quality audits.</li>
        </ul>
      </div>
      <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-900">Our Units</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {["Vaigai Dam Road", "Velappar Kovil Road", "Aandipatti"].map((location) => (
            <div key={location} className="rounded-xl border border-emerald-100 bg-surface p-4 text-sm text-slate-700">
              <p className="font-semibold text-primary">{location}</p>
              <p>Cold pressed unit • 24/7 operations</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>
);

export default About;

