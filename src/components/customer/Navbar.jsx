
import { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Search,
  UserRound,
  Heart,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";

import { useCart } from "../../hooks/useCart";
import { useWishlist } from "../../hooks/useWishlist";
import { useCategories } from "../../hooks/useCatalogue";
import { useAuth } from "../../hooks/useAuth";

import Logo from "../common/Logo";


function Navbar() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
    isAdmin,
    isCustomer,
  } = useAuth();

  const accountPath = isAuthenticated
    ? isAdmin
      ? "/admin"
      : "/account"
    : "/login";


  // Cart
  const {
    data: cart,
  } = useCart();

  const cartQuantity =
    isAuthenticated && isCustomer
      ? cart?.totalQuantity ?? 0
      : 0;


  // Wishlist
  const {
    data: wishlist = [],
  } = useWishlist();

  const wishlistQuantity =
    isAuthenticated && isCustomer
      ? wishlist.length
      : 0;


  // Retrieve categories
  const {
    data: categories = [],
    isPending: isCategoriesPending,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useCategories();


  // Preferred categories for desktop navigation
  const preferredCategorySlugs = [
    "smartphones",
    "laptops",
    "mobile-accessories",
    "gaming",
  ];

  const featuredCategories = preferredCategorySlugs
    .map((slug) =>
      categories.find((category) => category.slug === slug)
    )
    .filter(Boolean);


  // Handle product search
  const handleSearch = (event) => {
    event.preventDefault();

    if (!searchTerm.trim()) return;

    navigate(
      `/shop?search=${encodeURIComponent(searchTerm.trim())}`
    );

    setIsMobileMenuOpen(false);
    setIsCategoryOpen(false);
  };


  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-blue-600"
        : "text-slate-700 hover:text-blue-600"
    }`;


  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">

      {/* Announcement bar */}
      <div className="bg-slate-900 px-4 py-2 text-center text-xs text-white sm:text-sm">
        Your destination for premium gadgets and accessories
      </div>


      {/* Main navbar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2">

        {/* Logo */}
        <div className="inline-flex shrink-0 overflow-hidden rounded-lg bg-white p-1">
          <Logo />
        </div>


        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-xl flex-1 overflow-hidden rounded-lg border border-slate-300 focus-within:border-blue-600 lg:flex"
        >
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search for gadgets..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
          />

          <button
            type="submit"
            aria-label="Search"
            className="cursor-pointer bg-blue-600 px-5 text-white transition-colors hover:bg-blue-700"
          >
            <Search size={20} />
          </button>
        </form>


        {/* Account, wishlist and cart */}
        <div className="flex items-center gap-4 sm:gap-6">

          {/* Account */}
          <Link
            to={accountPath}
            className="flex flex-col items-center gap-1 text-slate-700 hover:text-blue-600"
            aria-label="Account"
          >
            <UserRound size={23} />

            <span className="hidden max-w-24 truncate text-xs sm:block">
              {isAuthenticated
                ? isAdmin
                  ? "Dashboard"
                  : `Hi, ${user?.firstName || "Customer"}`
                : "Account"}
            </span>
          </Link>


          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="flex flex-col items-center gap-1 text-slate-700 hover:text-blue-600"
            aria-label={`Wishlist, ${wishlistQuantity} items`}
          >
            <div className="relative">

              <Heart size={23} />

              {wishlistQuantity > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {wishlistQuantity > 99
                    ? "99+"
                    : wishlistQuantity}
                </span>
              )}

            </div>

            <span className="hidden text-xs sm:block">
              Wishlist
            </span>
          </Link>


          {/* Cart */}
          <Link
            to="/cart"
            className="flex flex-col items-center gap-1 text-slate-700 hover:text-blue-600"
            aria-label={`Shopping cart, ${cartQuantity} items`}
          >
            <div className="relative">

              <ShoppingCart size={23} />

              {cartQuantity > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                  {cartQuantity > 99
                    ? "99+"
                    : cartQuantity}
                </span>
              )}

            </div>

            <span className="hidden text-xs sm:block">
              Cart
            </span>
          </Link>


          {/* Mobile menu button */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() =>
              setIsMobileMenuOpen((previous) => !previous)
            }
            className="cursor-pointer text-slate-700 lg:hidden"
          >
            {isMobileMenuOpen ? (
              <X size={26} />
            ) : (
              <Menu size={26} />
            )}
          </button>

        </div>
      </div>


      {/* Mobile search */}
      <div className="px-4 pb-3 lg:hidden">

        <form
          onSubmit={handleSearch}
          className="flex overflow-hidden rounded-lg border border-slate-300 focus-within:border-blue-600"
        >
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search for gadgets..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
          />

          <button
            type="submit"
            aria-label="Search"
            className="cursor-pointer bg-blue-600 px-4 text-white"
          >
            <Search size={20} />
          </button>
        </form>

      </div>


      {/* Desktop category navigation */}
      <div className="hidden border-t border-slate-100 lg:block">

        <nav className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3">

          {/* Category dropdown */}
          <div className="relative">

            <button
              type="button"
              aria-expanded={isCategoryOpen}
              onClick={() =>
                setIsCategoryOpen((previous) => !previous)
              }
              className="flex cursor-pointer items-center gap-3 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Menu size={18} />
              All Categories
              <ChevronDown size={16} />
            </button>

            {isCategoryOpen && (
              <div className="absolute left-0 top-full mt-2 max-h-[60vh] w-60 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2 shadow-lg">

                {isCategoriesPending ? (
                  <p className="px-4 py-3 text-sm text-slate-500">
                    Loading categories...
                  </p>
                ) : isCategoriesError ? (
                  <div className="px-4 py-3">

                    <p className="text-sm text-slate-500">
                      Unable to load categories.
                    </p>

                    <button
                      type="button"
                      onClick={() => refetchCategories()}
                      className="mt-2 cursor-pointer text-sm font-medium text-blue-600"
                    >
                      Try Again
                    </button>

                  </div>
                ) : categories.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-slate-500">
                    No categories available.
                  </p>
                ) : (
                  categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/shop?category=${encodeURIComponent(category.slug)}`}
                      onClick={() => setIsCategoryOpen(false)}
                      className="block rounded-md px-4 py-3 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                    >
                      {category.name}
                    </Link>
                  ))
                )}

              </div>
            )}

          </div>


          <NavLink
            to="/"
            end
            className={navLinkClass}
            onClick={() => setIsCategoryOpen(false)}
          >
            Home
          </NavLink>

          <NavLink
            to="/shop"
            className={navLinkClass}
            onClick={() => setIsCategoryOpen(false)}
          >
            Shop
          </NavLink>


          {/* Dynamic desktop featured categories */}
          {featuredCategories.map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${encodeURIComponent(category.slug)}`}
              onClick={() => setIsCategoryOpen(false)}
              className="text-sm font-medium text-slate-700 hover:text-blue-600"
            >
              {category.name}
            </Link>
          ))}

        </nav>
      </div>


      {/* Mobile navigation */}
      {isMobileMenuOpen && (
        <nav className="max-h-[60vh] space-y-2 overflow-y-auto border-t border-slate-200 bg-white p-4 lg:hidden">

          <NavLink
            to="/"
            end
            onClick={() => setIsMobileMenuOpen(false)}
            className="block rounded-lg px-4 py-3 hover:bg-blue-50"
          >
            Home
          </NavLink>

          <NavLink
            to="/shop"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block rounded-lg px-4 py-3 hover:bg-blue-50"
          >
            Shop
          </NavLink>


          {/* Mobile wishlist link */}
          <Link
            to="/wishlist"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center justify-between rounded-lg px-4 py-3 hover:bg-blue-50"
          >
            <span className="flex items-center gap-2">
              <Heart size={18} />
              Wishlist
            </span>

            {wishlistQuantity > 0 && (
              <span className="rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
                {wishlistQuantity}
              </span>
            )}
          </Link>


          <p className="px-4 pt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Categories
          </p>


          {/* Dynamic mobile categories */}
          {isCategoriesPending ? (
            <p className="px-4 py-3 text-sm text-slate-500">
              Loading categories...
            </p>
          ) : isCategoriesError ? (
            <button
              type="button"
              onClick={() => refetchCategories()}
              className="cursor-pointer px-4 py-3 text-sm text-blue-600"
            >
              Retry loading categories
            </button>
          ) : categories.length === 0 ? (
            <p className="px-4 py-3 text-sm text-slate-500">
              No categories available.
            </p>
          ) : (
            categories.map((category) => (
              <Link
                key={category.id}
                to={`/shop?category=${encodeURIComponent(category.slug)}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block rounded-lg px-4 py-3 text-sm text-slate-700 hover:bg-blue-50"
              >
                {category.name}
              </Link>
            ))
          )}

        </nav>
      )}

    </header>
  );
}

export default Navbar;
