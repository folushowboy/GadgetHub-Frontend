import {
  Truck,
  ShieldCheck,
  PackageCheck,
  Headset,
} from "lucide-react";

const benefits = [
  {
    id: 1,
    icon: Truck,
    title: "Convenient Delivery",
    description: "Shop from the comfort of your home.",
  },
  {
    id: 2,
    icon: ShieldCheck,
    title: "Secure Payments",
    description: "Payments powered by Paystack.",
  },
  {
    id: 3,
    icon: PackageCheck,
    title: "Quality Gadgets",
    description: "Explore our curated product collection.",
  },
  {
    id: 4,
    icon: Headset,
    title: "Customer Support",
    description: "Help with your shopping experience.",
  },
];

function StoreBenefits() {
  return (
    <section
      aria-label="Shopping benefits"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6"
    >

      <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-4">

        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <div
              key={benefit.id}
              className="flex items-center gap-4"
            >

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Icon size={25} aria-hidden="true" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {benefit.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {benefit.description}
                </p>
              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}

export default StoreBenefits;