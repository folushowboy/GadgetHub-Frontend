import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function SectionHeader({
  title,
  description,
  link,
  linkText = "View All",
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h2>

        {description && (
          <p className="mt-2 text-sm text-slate-500">
            {description}
          </p>
        )}
      </div>

      {link && (
        <Link
          to={link}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-800"
        >
          {linkText}
          <ArrowRight size={18} />
        </Link>
      )}

    </div>
  );
}

export default SectionHeader;