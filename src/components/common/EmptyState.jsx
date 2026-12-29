import { PackageOpen } from "lucide-react";

function EmptyState({
  title = "Nothing to display",
  message = "There are no items available.",
  icon: Icon = PackageOpen,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">

      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <Icon
          size={32}
          className="text-slate-400"
        />
      </div>

      <h3 className="text-lg font-semibold text-slate-900">
        {title}
      </h3>

      <p className="max-w-sm text-sm text-slate-500">
        {message}
      </p>

    </div>
  );
}

export default EmptyState;