function FormInput({
  label,
  name,
  type = "text",
  error,
  registration,
  ...props
}) {
  return (
    <div className="space-y-2">

      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <input
        {...registration}
        {...props}
        id={name}
        name={name}
        type={type}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`w-full rounded-lg border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:ring-2 ${
          error
            ? "border-red-500 focus:ring-red-100"
            : "border-slate-300 focus:border-blue-600 focus:ring-blue-100"
        }`}
      />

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

export default FormInput;