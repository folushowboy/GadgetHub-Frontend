import { Link } from "react-router-dom";
import { MapPin, ShieldCheck } from "lucide-react";

import { useCategories } from "../../hooks/useCatalogue";
import Logo from "../common/Logo";

function Footer() {

  // Retrieve categories from the backend
  const {
    data: categories = [],
    isPending: isCategoriesPending,
    isError: isCategoriesError,
  } = useCategories();

  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Shop Products", path: "/shop" },
    { name: "My Account", path: "/account" },
    { name: "Wishlist", path: "/wishlist" },
    { name: "Shopping Cart", path: "/cart" },
  ];

  const supportLinks = [
    { name: "My Orders", path: "/orders" },
    { name: "Track Order", path: "/orders" },
    { name: "Delivery Information", path: "/delivery-information" },
    { name: "Returns & Refunds", path: "/returns" },
  ];

  const footerLinkClass =
    "text-sm text-slate-400 transition-colors hover:text-blue-400";

  return (
    <footer className="bg-slate-900 text-white">

      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand information */}
          <div>

            <div className="inline-flex overflow-hidden rounded-lg bg-white p-1">
              <Logo />
            </div>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              Your destination for premium gadgets,
              electronics and accessories. Discover
              technology that fits your lifestyle.
            </p>

          </div>

          {/* Quick links */}
          <div>

            <h3 className="mb-5 text-lg font-semibold">
              Quick Links
            </h3>

            <ul className="space-y-3">

              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className={footerLinkClass}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}

            </ul>

          </div>

          {/* Dynamic product categories */}
          <div>

            <h3 className="mb-5 text-lg font-semibold">
              Categories
            </h3>

            {isCategoriesPending ? (
              <p className="text-sm text-slate-400">
                Loading categories...
              </p>
            ) : isCategoriesError ? (
              <p className="text-sm text-slate-400">
                Categories are currently unavailable.
              </p>
            ) : categories.length === 0 ? (
              <p className="text-sm text-slate-400">
                No categories available.
              </p>
            ) : (
              <ul className="space-y-3">

                {categories.map((category) => (
                  <li key={category.id}>

                    <Link
                      to={`/shop?category=${encodeURIComponent(category.slug)}`}
                      className={footerLinkClass}
                    >
                      {category.name}
                    </Link>

                  </li>
                ))}

              </ul>
            )}

          </div>

          {/* Customer support */}
          <div>

            <h3 className="mb-5 text-lg font-semibold">
              Customer Support
            </h3>

            <ul className="space-y-3">

              {supportLinks.map((link) => (
                <li key={link.name}>

                  <Link
                    to={link.path}
                    className={footerLinkClass}
                  >
                    {link.name}
                  </Link>

                </li>
              ))}

            </ul>

            <div className="mt-6 flex items-center gap-3 text-sm text-slate-400">

              <MapPin
                size={18}
                className="shrink-0 text-blue-400"
              />

              <span>Lagos, Nigeria</span>

            </div>

          </div>

        </div>
      </div>

      {/* Payment information */}
      <div className="border-y border-slate-700 bg-slate-800/50">

        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-4">

          <ShieldCheck
            size={24}
            className="shrink-0 text-blue-400"
          />

          <p className="text-sm text-slate-300">
            Secure payments powered by{" "}

            <span className="font-semibold text-white">
              Paystack
            </span>

          </p>

        </div>
      </div>

      {/* Copyright section */}
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:px-6 md:flex-row">

        <p className="text-sm text-slate-400">
          &copy; {new Date().getFullYear()} GadgetHub.
          All rights reserved.
        </p>

        <div className="flex flex-wrap justify-center gap-5">

          <Link
            to="/privacy-policy"
            className={footerLinkClass}
          >
            Privacy Policy
          </Link>

          <Link
            to="/terms"
            className={footerLinkClass}
          >
            Terms & Conditions
          </Link>

        </div>

      </div>

    </footer>
  );
}

export default Footer;