import { CircleAlert } from "lucide-react";

function ErrorState({
  message = "Something went wrong.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-4 py-12 text-center"
    >
      <CircleAlert
        size={40}
        className="text-red-500"
      />

      <p className="text-sm text-slate-600">
        {message}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export default ErrorState;