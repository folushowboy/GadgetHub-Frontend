import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import AddressForm from "./AddressForm";


function AddressModal({
  address = null,
  user,
  onClose,
  onSubmit,
  isSubmitting = false,
  isFirstAddress = false,
}) {
  const dialogRef = useRef(null);

  const isEditing = Boolean(address);


  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);


  function handleCancel(event) {
    event.preventDefault();

    if (!isSubmitting) {
      onClose();
    }
  }


  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="address-modal-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border-0 bg-white p-0 shadow-xl backdrop:bg-slate-900/50"
    >

      {/* Modal header */}
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white p-5 sm:p-6">

        <div>

          <h2
            id="address-modal-title"
            className="text-xl font-bold text-slate-900"
          >

            {isEditing
              ? "Edit Delivery Address"
              : "Add Delivery Address"}

          </h2>

          <p className="mt-1 text-sm text-slate-500">

            {isEditing
              ? "Update your saved delivery information."
              : "Enter the details of your delivery location."}

          </p>

        </div>


        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close address form"
          className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
        >
          <X size={21} />
        </button>

      </div>


      {/* Address form */}
      <div className="p-5 sm:p-6">

        <AddressForm
          key={address?.id ?? "new-address"}
          address={address}
          user={user}
          onSubmit={onSubmit}
          onCancel={onClose}
          isSubmitting={isSubmitting}
          isFirstAddress={isFirstAddress}
        />

      </div>

    </dialog>
  );
}

export default AddressModal;