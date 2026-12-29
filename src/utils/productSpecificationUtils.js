export const MAX_PRODUCT_SPECIFICATIONS = 100;

export const MAX_DISPLAY_ORDER = 2147483647;


// ==========================================
// SUGGESTED SPECIFICATION GROUPS
// ==========================================

export const SPECIFICATION_GROUPS = [
    "General",
    "Display",
    "Performance",
    "Memory",
    "Storage",
    "Camera",
    "Battery",
    "Connectivity",
    "Audio",
    "Design",
    "Dimensions",
    "Software",
    "Security",
    "Ports",
    "Power",
    "Compatibility",
    "Other"
];


// ==========================================
// CREATE INITIAL FORM STATE
// ==========================================

export const createSpecificationForm = (
    specification = null,
    displayOrder = 0
) => ({
    name: specification?.name ?? "",
    value: specification?.value ?? "",
    group: specification?.group ?? "",
    displayOrder: String(
        specification?.displayOrder ?? displayOrder
    )
});


// ==========================================
// NORMALIZE SPECIFICATION NAME
// ==========================================

export const normalizeSpecificationName = (name) =>
    String(name ?? "").trim().toLowerCase();


// ==========================================
// VALIDATE SPECIFICATION
// ==========================================

export const validateSpecification = (specification) => {
    const errors = {};

    const name = specification.name.trim();
    const value = specification.value.trim();
    const group = specification.group.trim();

    const order = String(
        specification.displayOrder
    ).trim();

    const orderNumber = Number(order);

    if (!name) {
        errors.name = "Specification name is required.";
    } else if (name.length > 100) {
        errors.name =
            "Name cannot exceed 100 characters.";
    }

    if (!value) {
        errors.value = "Specification value is required.";
    } else if (value.length > 500) {
        errors.value =
            "Value cannot exceed 500 characters.";
    }

    if (group.length > 100) {
        errors.group =
            "Group cannot exceed 100 characters.";
    }

    if (
        !/^\d+$/.test(order) ||
        !Number.isInteger(orderNumber) ||
        orderNumber < 0 ||
        orderNumber > MAX_DISPLAY_ORDER
    ) {
        errors.displayOrder =
            "Enter a valid non-negative whole number.";
    }

    return errors;
};


// ==========================================
// BUILD API PAYLOAD
// ==========================================

export const buildSpecificationPayload = (
    specification
) => ({
    name: specification.name.trim(),
    value: specification.value.trim(),
    group: specification.group.trim() || null,
    displayOrder: Number(
        specification.displayOrder
    )
});


// ==========================================
// CHECK DUPLICATE SPECIFICATION NAME
// ==========================================

export const hasDuplicateSpecificationName = (
    name,
    specifications = [],
    excludedId = null
) => {
    const normalizedName =
        normalizeSpecificationName(name);

    return specifications.some(
        (specification) =>
            specification.id !== excludedId &&
            normalizeSpecificationName(
                specification.name
            ) === normalizedName
    );
};


// ==========================================
// SUGGEST NEXT DISPLAY ORDER
// ==========================================

export const getNextSpecificationOrder = (
    specifications = []
) => {
    if (specifications.length === 0) {
        return 0;
    }

    return Math.min(
        Math.max(
            ...specifications.map(
                (specification) =>
                    Number(specification.displayOrder)
            )
        ) + 1,
        MAX_DISPLAY_ORDER
    );
};


// ==========================================
// SORT SPECIFICATIONS
// ==========================================

export const sortSpecifications = (
    specifications = []
) =>
    [...specifications].sort(
        (a, b) =>
            a.displayOrder - b.displayOrder ||
            a.id.localeCompare(b.id)
    );


// ==========================================
// GROUP SPECIFICATIONS
// ==========================================

export const groupSpecifications = (
    specifications = []
) => {
    const groups = new Map();

    sortSpecifications(specifications).forEach(
        (specification) => {
            const groupName =
                specification.group?.trim() || "Ungrouped";

            const groupKey =
                groupName.toLowerCase();

            if (!groups.has(groupKey)) {
                groups.set(groupKey, {
                    name: groupName,
                    specifications: []
                });
            }

            groups
                .get(groupKey)
                .specifications.push(specification);
        }
    );

    return Array.from(groups.values());
};