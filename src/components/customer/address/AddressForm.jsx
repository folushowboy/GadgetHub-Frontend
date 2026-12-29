import { useState } from "react";
import { LoaderCircle } from "lucide-react";


const fields = [
  {
    name: "label",
    label: "Address Label",
    placeholder: "e.g. Home, Office",
    maxLength: 50,
    required: true,
  },
  {
    name: "fullName",
    label: "Full Name",
    placeholder: "Enter recipient's full name",
    maxLength: 200,
    required: true,
  },
  {
    name: "phoneNumber",
    label: "Phone Number",
    placeholder: "Enter phone number",
    type: "tel",
    maxLength: 30,
    required: true,
  },
  {
    name: "city",
    label: "City",
    placeholder: "Enter city",
    maxLength: 100,
    required: true,
  },
  {
    name: "state",
    label: "State",
    placeholder: "Enter state",
    maxLength: 100,
    required: true,
  },
  {
    name: "country",
    label: "Country",
    placeholder: "Enter country",
    maxLength: 100,
    required: true,
  },
  {
    name: "postalCode",
    label: "Postal Code",
    placeholder: "Enter postal code",
    maxLength: 20,
    required: false,
  },
];


const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50";


function AddressForm({
  address = null,
  user,
  onSubmit,
  onCancel,
  isSubmitting = false,
  isFirstAddress = false,
}) {
  const isEditing = Boolean(address);

  const [formData, setFormData] = useState({
    label: address?.label ?? "",

    fullName:
      address?.fullName ??
      user?.fullName ??
      "",

    phoneNumber:
      address?.phoneNumber ??
      user?.phoneNumber ??
      "",

    address: address?.address ?? "",

    city: address?.city ?? "",

    state: address?.state ?? "",

    country: address?.country ?? "Nigeria",

    postalCode: address?.postalCode ?? "",

    deliveryInstructions:
      address?.deliveryInstructions ?? "",

    isDefault:
      address?.isDefault ??
      isFirstAddress,
  });


  function handleChange(event) {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((previous) => ({
      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  }


  function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) return;

    const payload = {
      label: formData.label.trim(),

      fullName: formData.fullName.trim(),

      phoneNumber:
        formData.phoneNumber.trim(),

      address: formData.address.trim(),

      city: formData.city.trim(),

      state: formData.state.trim(),

      country: formData.country.trim(),

      postalCode:
        formData.postalCode.trim() || null,

      deliveryInstructions:
        formData.deliveryInstructions.trim() ||
        null,
    };


    // IsDefault belongs only to the create DTO
    if (!isEditing) {
      payload.isDefault =
        isFirstAddress ||
        formData.isDefault;
    }

    onSubmit(payload);
  }


  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >

      <fieldset
        disabled={isSubmitting}
        className="space-y-5"
      >

        {/* Basic address fields */}
        <div className="grid gap-5 sm:grid-cols-2">

          {fields.map((field) => (
            <div key={field.name}>

              <label
                htmlFor={field.name}
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                {field.label}

                {field.required ? (
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                ) : (
                  <span className="ml-1 text-xs font-normal text-slate-400">
                    (Optional)
                  </span>
                )}

              </label>

              <input
                id={field.name}
                name={field.name}
                type={field.type || "text"}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                required={field.required}
                pattern={
                  field.required
                    ? ".*\\S.*"
                    : undefined
                }
                className={inputClass}
              />

            </div>
          ))}

        </div>


        {/* Street address */}
        <div>

          <label
            htmlFor="address"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Street Address

            <span className="ml-1 text-red-500">
              *
            </span>

          </label>

          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="House number, street name and area"
            maxLength={500}
            rows={3}
            required
            className={`${inputClass} resize-y`}
          />

        </div>


        {/* Delivery instructions */}
        <div>

          <label
            htmlFor="deliveryInstructions"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Delivery Instructions

            <span className="ml-1 text-xs font-normal text-slate-400">
              (Optional)
            </span>

          </label>

          <textarea
            id="deliveryInstructions"
            name="deliveryInstructions"
            value={formData.deliveryInstructions}
            onChange={handleChange}
            placeholder="Landmarks, gate number or special delivery instructions"
            maxLength={500}
            rows={3}
            className={`${inputClass} resize-y`}
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {formData.deliveryInstructions.length}/500
          </p>

        </div>


        {/* Default address option */}
        {!isEditing && (
          <label className="flex items-start gap-3 rounded-lg bg-slate-50 p-4">

            <input
              type="checkbox"
              name="isDefault"
              checked={
                isFirstAddress ||
                formData.isDefault
              }
              disabled={isFirstAddress}
              onChange={handleChange}
              className="mt-1 h-4 w-4 accent-blue-600"
            />

            <div>

              <p className="text-sm font-medium text-slate-900">
                Set as default delivery address
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">

                {isFirstAddress
                  ? "Your first delivery address will automatically become your default address."
                  : "Use this address as your preferred delivery address."}

              </p>

            </div>

          </label>
        )}

      </fieldset>


      {/* Form actions */}
      <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">

        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="cursor-pointer rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >

          {isSubmitting && (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          )}

          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Save Address"}

        </button>

      </div>

    </form>
  );
}

export default AddressForm;