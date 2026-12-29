import { useEffect, useRef } from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";

export default function CancelOrderModal({
  orderNumber,
  onClose,
  onConfirm,
  isCancelling = false,
}) {
  const dialogRef = useRef(null);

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

    if (!isCancelling) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="cancel-order-title"
      aria-describedby="cancel-order-description"
      className="m-auto w-[calc(100%-2rem)] max-w-md
        rounded-2xl border-0 bg-white p-6
        shadow-xl backdrop:bg-black/50"
    >
      <div className="mb-4 flex h-14 w-14
        items-center justify-center rounded-full
        bg-red-50">

        <AlertTriangle
          size={28}
          className="text-red-600"
        />
      </div>

      <h2
        id="cancel-order-title"
        className="text-xl font-bold text-gray-900"
      >
        Cancel this order?
      </h2>

      <p
        id="cancel-order-description"
        className="mt-3 text-sm leading-relaxed
          text-gray-600"
      >
        Cancelling this order cannot be undone.
        Are you sure you want to continue?
      </p>

      <div className="mt-4 rounded-lg bg-gray-50 p-3">
        <p className="text-xs text-gray-500">
          Order number
        </p>

        <p className="mt-1 break-all text-sm
          font-medium text-gray-800">
          {orderNumber}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          disabled={isCancelling}
          className="rounded-lg border border-gray-200
            px-4 py-3 text-sm font-semibold
            text-gray-700 hover:bg-gray-50
            disabled:opacity-50"
        >
          Keep order
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={isCancelling}
          className="inline-flex items-center
            justify-center gap-2 rounded-lg
            bg-red-600 px-4 py-3 text-sm
            font-semibold text-white
            hover:bg-red-700 disabled:opacity-50"
        >
          {isCancelling ? (
            <>
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
              Cancelling...
            </>
          ) : (
            "Cancel order"
          )}
        </button>
      </div>
    </dialog>
  );
}