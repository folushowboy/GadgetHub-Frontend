export const MAX_PRODUCT_IMAGES = 10;

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const MAX_DISPLAY_ORDER = 2147483647;

export const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

export const ALLOWED_IMAGE_EXTENSIONS = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
];


// ==========================================
// VALIDATE IMAGE FILE
// ==========================================

export const validateImageFile = (file) => {
    if (!file) {
        return "Please select an image.";
    }

    if (file.size === 0) {
        return "The selected image is empty.";
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return "Image must not exceed 5 MB.";
    }

    const fileName = file.name.toLowerCase();

    const hasValidExtension =
        ALLOWED_IMAGE_EXTENSIONS.some(
            (extension) => fileName.endsWith(extension)
        );

    if (
        !hasValidExtension ||
        !ALLOWED_IMAGE_TYPES.includes(file.type)
    ) {
        return "Only JPG, JPEG, PNG and WebP images are supported.";
    }

    return null;
};


// ==========================================
// VALIDATE DISPLAY ORDER
// ==========================================

export const isValidDisplayOrder = (value) => {
    const normalized = String(value).trim();
    const number = Number(normalized);

    return (
        /^\d+$/.test(normalized) &&
        Number.isInteger(number) &&
        number >= 0 &&
        number <= MAX_DISPLAY_ORDER
    );
};


// ==========================================
// FORMAT FILE SIZE
// ==========================================

export const formatFileSize = (bytes) => {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};


// ==========================================
// SORT PRODUCT IMAGES
// ==========================================

export const sortProductImages = (images = []) =>
    [...images].sort((a, b) => {
        const primaryDifference =
            Number(b.isPrimary) - Number(a.isPrimary);

        if (primaryDifference !== 0) {
            return primaryDifference;
        }

        const orderDifference =
            a.displayOrder - b.displayOrder;

        if (orderDifference !== 0) {
            return orderDifference;
        }

        return a.id.localeCompare(b.id);
    });


// ==========================================
// SUGGEST NEXT DISPLAY ORDER
// ==========================================

export const getNextDisplayOrder = (images = []) => {
    if (images.length === 0) {
        return 0;
    }

    return Math.min(
        Math.max(...images.map(
            (image) => image.displayOrder
        )) + 1,
        MAX_DISPLAY_ORDER
    );
};