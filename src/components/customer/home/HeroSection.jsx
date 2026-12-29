import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import heroImage from "../../../assets/banners/hero.png";

function HeroSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">

      <div className="relative isolate overflow-hidden rounded-2xl bg-slate-900">

        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl"
        />

        <div className="grid items-center gap-8 px-6 py-12 sm:px-10 lg:grid-cols-2 lg:px-14 lg:py-16">

          {/* Hero content */}
          <div>

            <span className="inline-flex rounded-full bg-blue-500/15 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-blue-300">
              Upgrade your everyday
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Technology that moves you{" "}
              <span className="text-blue-400">
                forward.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
              Discover premium smartphones, laptops,
              electronics and accessories designed
              to elevate your everyday experience.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Shop Now
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/shop?category=smartphones"
                className="inline-flex items-center justify-center rounded-lg border border-slate-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Explore Smartphones
              </Link>

            </div>

          </div>

          {/* Hero image */}
          <div className="flex items-center justify-center">

            <img
              src={heroImage}
              alt="Premium smartphones, laptops and wireless headphones"
              className="h-64 w-full object-contain sm:h-80 lg:h-[420px]"
              fetchPriority="high"
            />

          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;