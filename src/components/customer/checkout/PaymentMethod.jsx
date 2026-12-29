import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";


function PaymentMethod() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

      <h2 className="text-lg font-bold text-slate-900">
        Payment Method
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Choose how you would like to pay.
      </p>


      <div className="mt-5 flex items-start gap-4 rounded-xl border border-blue-500 bg-blue-50/40 p-4">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">

          <CreditCard size={24} />

        </div>


        <div className="flex-1">

          <h3 className="font-semibold text-slate-900">
            Paystack
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Pay securely using your card,
            bank transfer or other supported
            payment methods.
          </p>

        </div>


        <CheckCircle2
          size={21}
          className="shrink-0 text-blue-600"
        />

      </div>


      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">

        <ShieldCheck
          size={17}
          className="text-green-600"
        />

        Your payment will be processed securely
        by Paystack.

      </div>

    </section>
  );
}

export default PaymentMethod;