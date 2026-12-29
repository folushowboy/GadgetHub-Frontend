import { useState } from "react";
import { ImageOff, ChevronLeft, ChevronRight } from "lucide-react";

import { sortProductImages } from "../../../utils/productUtils";

function ProductGallery({
  images = [],
  productName,
}) {
  const sortedImages = sortProductImages(images);

  const [selectedImageId, setSelectedImageId] =
    useState(null);

  const [failedImages, setFailedImages] =
    useState([]);

  const selectedImage =
    sortedImages.find(
      (image) => image.id === selectedImageId
    ) ?? sortedImages[0];

  const currentIndex = sortedImages.findIndex(
    (image) => image.id === selectedImage?.id
  );

  const showImage =
    selectedImage?.imageUrl &&
    !failedImages.includes(selectedImage.imageUrl);

  function handleImageError(imageUrl) {
    setFailedImages((previous) =>
      previous.includes(imageUrl)
        ? previous
        : [...previous, imageUrl]
    );
  }

  function handlePreviousImage() {
    if (sortedImages.length <= 1) return;

    const previousIndex =
      (currentIndex - 1 + sortedImages.length) %
      sortedImages.length;

    setSelectedImageId(
      sortedImages[previousIndex].id
    );
  }

  function handleNextImage() {
    if (sortedImages.length <= 1) return;

    const nextIndex =
      (currentIndex + 1) % sortedImages.length;

    setSelectedImageId(
      sortedImages[nextIndex].id
    );
  }

  return (
    <div className="min-w-0 space-y-4">

      {/* Main product image */}
      <div className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">

        {showImage ? (
          <img
            src={selectedImage.imageUrl}
            alt={
              selectedImage.altText || productName
            }
            onError={() =>
              handleImageError(selectedImage.imageUrl)
            }
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center gap-3">

            <ImageOff
              size={64}
              className="text-slate-300"
            />

            <p className="text-sm text-slate-500">
              Image unavailable
            </p>

          </div>
        )}

        {/* Gallery navigation */}
        {sortedImages.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous product image"
              onClick={handlePreviousImage}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-blue-600 hover:text-white"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              aria-label="Next product image"
              onClick={handleNextImage}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-blue-600 hover:text-white"
            >
              <ChevronRight size={22} />
            </button>

            <span className="absolute bottom-4 right-4 rounded-full bg-slate-900/70 px-3 py-1 text-xs text-white">
              {currentIndex + 1} / {sortedImages.length}
            </span>
          </>
        )}

      </div>

      {/* Image thumbnails */}
      {sortedImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">

          {sortedImages.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={`View product image ${index + 1}`}
              aria-pressed={
                selectedImage?.id === image.id
              }
              onClick={() =>
                setSelectedImageId(image.id)
              }
              className={`flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 bg-white p-2 transition-colors sm:h-24 sm:w-24 ${
                selectedImage?.id === image.id
                  ? "border-blue-600"
                  : "border-slate-200 hover:border-blue-300"
              }`}
            >

              {image.imageUrl &&
              !failedImages.includes(image.imageUrl) ? (
                <img
                  src={image.imageUrl}
                  alt={
                    image.altText ||
                    `${productName} image ${index + 1}`
                  }
                  loading="lazy"
                  onError={() =>
                    handleImageError(image.imageUrl)
                  }
                  className="h-full w-full object-contain"
                />
              ) : (
                <ImageOff
                  size={24}
                  className="text-slate-300"
                />
              )}

            </button>
          ))}

        </div>
      )}

    </div>
  );
}

export default ProductGallery;