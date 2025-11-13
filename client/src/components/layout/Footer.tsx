import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-emerald-100 bg-white">
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-slate-600 md:flex-row">
      <p>&copy; {new Date().getFullYear()} Purivaa Oil Mills. Crafted in Tamil Nadu, India.</p>
      <div className="flex flex-wrap items-center gap-4">
        <Link to="/about" className="hover:text-primary">
          About
        </Link>
        <Link to="/contact" className="hover:text-primary">
          Contact
        </Link>
        <a href="mailto:support@purivaa.com" className="hover:text-primary">
          support@purivaa.com
        </a>
        <a href="tel:+917550015577" className="hover:text-primary">
          +91 75500 15577
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
