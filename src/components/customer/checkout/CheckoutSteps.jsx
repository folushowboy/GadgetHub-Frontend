import { Check } from "lucide-react";


const steps = [
  "Cart",
  "Checkout",
  "Payment",
];


function CheckoutSteps({ currentStep = 2 }) {
  return (
    <div className="mx-auto mb-10 flex max-w-xl items-center">

      {steps.map((step, index) => {
        const stepNumber = index + 1;

        const isCompleted =
          stepNumber < currentStep;

        const isCurrent =
          stepNumber === currentStep;

        return (
          <div
            key={step}
            className={`flex items-center ${
              index < steps.length - 1
                ? "flex-1"
                : ""
            }`}
          >

            <div
              aria-current={
                isCurrent ? "step" : undefined
              }
              className="flex flex-col items-center gap-2"
            >

              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                  isCompleted
                    ? "bg-green-100 text-green-600"
                    : isCurrent
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200 text-slate-500"
                }`}
              >

                {isCompleted
                  ? <Check size={18} />
                  : stepNumber}

              </div>

              <span
                className={`text-xs font-medium sm:text-sm ${
                  isCurrent
                    ? "text-blue-600"
                    : "text-slate-500"
                }`}
              >
                {step}
              </span>

            </div>


            {index < steps.length - 1 && (
              <div
                className={`mx-3 mb-6 h-0.5 flex-1 ${
                  isCompleted
                    ? "bg-green-500"
                    : "bg-slate-200"
                }`}
              />
            )}

          </div>
        );
      })}

    </div>
  );
}

export default CheckoutSteps;