import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

function PasswordInput({
  label = "Password",
  name = "password",
  registration,
  error,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-2">

      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">

        <input
          {...registration}
          {...props}
          id={name}
          name={name}
          type={showPassword ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`w-full rounded-lg border bg-white py-3 pl-4 pr-12 text-sm text-slate-900 outline-none transition-colors focus:ring-2 ${
            error
              ? "border-red-500 focus:ring-red-100"
              : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
          }`}
        />

        <button
          type="button"
          aria-label={
            showPassword ? "Hide password" : "Show password"
          }
          onClick={() =>
            setShowPassword((previous) => !previous)
          }
          className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-4 text-slate-500 hover:text-blue-600"
        >
          {showPassword ? (
            <EyeOff size={19} />
          ) : (
            <Eye size={19} />
          )}
        </button>

      </div>

      {error && (
        <p
          id={`${name}-error`}
          className="text-xs text-red-600"
          role="alert"
        >
          {error}
        </p>
      )}

    </div>
  );
}

export default PasswordInput;