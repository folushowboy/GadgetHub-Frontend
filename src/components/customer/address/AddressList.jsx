import { useState } from "react";

import {
  MapPin,
  Plus,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";

import {
  useDeliveryAddresses,
  useCreateDeliveryAddress,
  useUpdateDeliveryAddress,
  useDeleteDeliveryAddress,
  useSetDefaultDeliveryAddress,
  useIsAddressUpdating,
} from "../../../hooks/useDeliveryAddresses";

import { getApiErrorMessage } from "../../../utils/apiError";

import AddressCard from "./AddressCard";
import AddressModal from "./AddressModal";
import AddressSkeleton from "./AddressSkeleton";


const MAX_ADDRESSES = 10;


function AddressList({
  selectable = false,
  selectedAddressId = null,
  onSelectAddress,
  disabled = false,
}) {
  const { user } = useAuth();

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [editingAddress, setEditingAddress] =
    useState(null);


  // Retrieve saved addresses
  const {
    data: addresses = [],
    isPending,
    isError,
    error,
    refetch,
  } = useDeliveryAddresses();


  // Address mutations
  const createMutation =
    useCreateDeliveryAddress();

  const updateMutation =
    useUpdateDeliveryAddress();

  const deleteMutation =
    useDeleteDeliveryAddress();

  const defaultMutation =
    useSetDefaultDeliveryAddress();

 const hasActiveAddressMutation =
  useIsAddressUpdating();

const isAddressUpdating =
  disabled || hasActiveAddressMutation;


  const hasReachedLimit =
    addresses.length >= MAX_ADDRESSES;

  const isSaving =
    createMutation.isPending ||
    updateMutation.isPending;


  // Open the create address modal
  function handleAddAddress() {
    if (
      hasReachedLimit ||
      isAddressUpdating
    ) {
      return;
    }

    setEditingAddress(null);

    setIsModalOpen(true);
  }


  // Open the edit address modal
  function handleEditAddress(address) {
    if (isAddressUpdating) return;

    setEditingAddress(address);

    setIsModalOpen(true);
  }


  // Close the address modal
  function closeModal() {
    setIsModalOpen(false);

    setEditingAddress(null);
  }


  // Create or update an address
  async function handleSaveAddress(payload) {
    if (isAddressUpdating) return;

    try {
      if (editingAddress) {
        await updateMutation.mutateAsync({
          addressId: editingAddress.id,
          address: payload,
        });

      } else {
        const response =
          await createMutation.mutateAsync(
            payload
          );

        if (
          selectable &&
          response?.data?.id
        ) {
          onSelectAddress?.(
            response.data.id
          );
        }
      }

      closeModal();

    } catch {
      // The mutation hook displays the API error.
      // Keep the modal open so the user can retry.
    }
  }


  // Delete an address
  function handleDeleteAddress(addressId) {
    if (isAddressUpdating) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this delivery address?"
    );

    if (!confirmed) return;

    deleteMutation.mutate(addressId, {
      onSuccess: () => {
        if (
          selectable &&
          selectedAddressId === addressId
        ) {
          onSelectAddress?.(null);
        }
      },
    });
  }


  // Set a default address
  function handleSetDefault(addressId) {
    if (isAddressUpdating) return;

    defaultMutation.mutate(addressId);
  }


  return (
    <section>

      {/* Section heading */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold text-slate-900">
            Delivery Addresses
          </h2>

          <p className="mt-1 text-sm text-slate-500">

            {isPending || isError
              ? "Manage your saved delivery locations."
              : `${addresses.length} of ${MAX_ADDRESSES} saved addresses`}

          </p>

        </div>


        <button
          type="button"
          onClick={handleAddAddress}
          disabled={
            hasReachedLimit ||
            isAddressUpdating ||
            isPending ||
            isError
          }
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />

          Add Address
        </button>

      </div>


      {/* Address limit warning */}
      {hasReachedLimit && !isError && (
        <div className="mb-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">

          <AlertCircle
            size={18}
            className="shrink-0 text-amber-600"
          />

          <p className="text-sm text-amber-800">
            You have reached the maximum of
            10 saved addresses. Delete an existing
            address to add another.
          </p>

        </div>
      )}


      {/* Loading state */}
      {isPending ? (
        <AddressSkeleton />

      ) : isError ? (

        /* Error state */
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">

          <AlertCircle
            size={32}
            className="mx-auto text-red-500"
          />

          <p className="mt-3 text-sm text-slate-600">
            {getApiErrorMessage(
              error,
              "Unable to load delivery addresses."
            )}
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Try Again
          </button>

        </div>

      ) : addresses.length === 0 ? (

        /* Empty address state */
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">

            <MapPin
              size={30}
              className="text-blue-600"
            />

          </div>

          <h3 className="mt-4 font-semibold text-slate-900">
            No delivery addresses
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
            Add a delivery address to make
            checkout faster and easier.
          </p>

          <button
            type="button"
            onClick={handleAddAddress}
            disabled={isAddressUpdating}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={17} />

            Add Your First Address
          </button>

        </div>

      ) : (

        /* Saved address list */
        <div className="grid gap-4 sm:grid-cols-2">

          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}

              onEdit={handleEditAddress}

              onDelete={handleDeleteAddress}

              onSetDefault={handleSetDefault}

              disabled={isAddressUpdating}

              isDeleting={
                deleteMutation.isPending &&
                deleteMutation.variables ===
                  address.id
              }

              isSettingDefault={
                defaultMutation.isPending &&
                defaultMutation.variables ===
                  address.id
              }

              selectable={selectable}

              isSelected={
                selectedAddressId ===
                address.id
              }

              onSelect={onSelectAddress}
            />
          ))}

        </div>

      )}


      {/* Create or edit address modal */}
      {isModalOpen && (
        <AddressModal
          address={editingAddress}

          user={user}

          onClose={closeModal}

          onSubmit={handleSaveAddress}

          isSubmitting={isSaving}

          isFirstAddress={
            addresses.length === 0
          }
        />
      )}

    </section>
  );
}

export default AddressList;