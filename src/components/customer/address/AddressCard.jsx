import {
  MapPin,
  Pencil,
  Trash2,
  Phone,
  LoaderCircle,
} from "lucide-react";


function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  disabled = false,
  isDeleting = false,
  isSettingDefault = false,
  selectable = false,
  isSelected = false,
  onSelect,
}) {
  const formattedAddress = [
    address.address,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");


  return (
    <article
      className={`flex h-full flex-col rounded-xl border bg-white p-5 transition-colors ${
        isSelected
          ? "border-blue-500 ring-1 ring-blue-500"
          : "border-slate-200"
      }`}
    >

      {/* Address header */}
      <div className="flex flex-wrap items-center gap-2">

        <MapPin
          size={20}
          className="shrink-0 text-blue-600"
        />

        <h3 className="min-w-0 break-words font-semibold text-slate-900">
          {address.label}
        </h3>

        {address.isDefault && (
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
            Default
          </span>
        )}

      </div>


      {/* Recipient information */}
      <div className="mt-4 flex-1 space-y-2">

        <p className="break-words font-medium text-slate-900">
          {address.fullName}
        </p>

        <div className="flex items-center gap-2 text-sm text-slate-600">

          <Phone size={15} />

          {address.phoneNumber}

        </div>

        <p className="break-words text-sm leading-relaxed text-slate-500">
          {formattedAddress}
        </p>


        {address.deliveryInstructions && (
          <div className="mt-3 rounded-lg bg-slate-50 p-3">

            <p className="text-xs font-medium text-slate-700">
              Delivery Instructions
            </p>

            <p className="mt-1 break-words text-xs leading-relaxed text-slate-500">
              {address.deliveryInstructions}
            </p>

          </div>
        )}

      </div>


      {/* Checkout address selection */}
      {selectable && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelect?.(address.id)}
          aria-pressed={isSelected}
          className={`mt-4 w-full rounded-lg border px-4 py-2.5 text-sm font-medium ${
            isSelected
              ? "border-blue-600 bg-blue-50 text-blue-600"
              : "border-slate-300 text-slate-700 hover:border-blue-500"
          }`}
        >

          {isSelected
            ? "Selected Address"
            : "Deliver to this address"}

        </button>
      )}


      {/* Address actions */}
      <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-4">

        <button
          type="button"
          disabled={disabled}
          onClick={() => onEdit(address)}
          className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
        >
          <Pencil size={15} />

          Edit
        </button>


        {!address.isDefault && (
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onSetDefault(address.id)
            }
            className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 disabled:opacity-50"
          >

            {isSettingDefault && (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            )}

            Set as default

          </button>
        )}


        <button
          type="button"
          disabled={disabled}
          onClick={() => onDelete(address.id)}
          className="ml-auto flex cursor-pointer items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
        >

          {isDeleting ? (
            <LoaderCircle
              size={15}
              className="animate-spin"
            />
          ) : (
            <Trash2 size={15} />
          )}

          Delete

        </button>

      </div>

    </article>
  );
}

export default AddressCard;