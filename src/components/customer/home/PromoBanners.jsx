import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import laptopImage from "../../../assets/banners/laptop.png";
import audioImage from "../../../assets/banners/audio.png";

const promotions = [
  {
    id: 1,
    label: "Explore laptops",
    title: "Power meets performance.",
    description: "Find the perfect laptop for work and play.",
    image: laptopImage,
    imageAlt: "Premium laptop",
    link: "/shop?category=laptops",
    background: "bg-blue-50",
  },
  {
    id: 2,
    label: "Explore audio",
    title: "Sound without limits.",
    description: "Experience every beat in exceptional detail.",
    image: audioImage,
    imageAlt: "Wireless headphones",
    link: "/shop?category=audio",
    background: "bg-slate-100",
  },
];

function PromoBanners() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">

      <div className="grid gap-6 md:grid-cols-2">

        {promotions.map((promo) => (
          <article
            key={promo.id}
            className={`group grid min-h-60 grid-cols-2 items-center gap-3 overflow-hidden rounded-xl p-5 sm:p-7 ${promo.background}`}
          >

            {/* Promotional content */}
            <div>

              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                {promo.label}
              </p>

              <h2 className="mt-3 text-xl font-bold leading-tight text-slate-900 sm:text-2xl">
                {promo.title}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {promo.description}
              </p>

              <Link
                to={promo.link}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                Shop Now
                <ArrowRight size={16} />
              </Link>

            </div>

            {/* Promotional image */}
            <img
              src={promo.image}
              alt={promo.imageAlt}
              className="h-40 w-full object-contain transition-transform duration-500 group-hover:scale-105 sm:h-48"
            />

          </article>
        ))}

      </div>

    </section>
  );
}

export default PromoBanners;