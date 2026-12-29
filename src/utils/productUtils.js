export function calculateDiscount(price, compareAtPrice) {
  if (
    price == null ||
    compareAtPrice == null ||
    price < 0 ||
    compareAtPrice <= price
  ) {
    return 0;
  }

  return Math.round(
    ((compareAtPrice - price) / compareAtPrice) * 100
  );
}

export function getDefaultVariant(variants = []) {
  const activeVariants = variants.filter(
    (variant) => variant.isActive
  );

  const availableVariants = activeVariants
    .filter(
      (variant) =>
        variant.inStock && variant.stockQuantity > 0
    )
    .sort((a, b) => a.price - b.price);

  if (availableVariants.length > 0) {
    return availableVariants[0];
  }

  return (
    [...activeVariants].sort(
      (a, b) => a.price - b.price
    )[0] ?? null
  );
}

export function sortProductImages(images = []) {
  return [...images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) {
      return Number(b.isPrimary) - Number(a.isPrimary);
    }

    return a.displayOrder - b.displayOrder;
  });
}

export function groupSpecifications(specifications = []) {
  const sortedSpecifications = [...specifications].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  const groups = new Map();

  sortedSpecifications.forEach((specification) => {
    const groupName =
      specification.group?.trim() || "General";

    if (!groups.has(groupName)) {
      groups.set(groupName, []);
    }

    groups.get(groupName).push(specification);
  });

  return Array.from(
    groups,
    ([name, items]) => ({ name, items })
  );
}