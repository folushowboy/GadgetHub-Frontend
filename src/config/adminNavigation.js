import {
    LayoutDashboard,
    Layers,
    Tag,
    Package,
    Warehouse,
    ShoppingCart,
    CreditCard,
    Users,
} from "lucide-react";

export const ADMIN_NAVIGATION = [
    {
        title: "Overview",
        items: [
            {
                label: "Dashboard",
                path: "/admin",
                icon: LayoutDashboard,
                end: true,
            },
        ],
    },
    {
        title: "Catalogue",
        items: [
            {
                label: "Categories",
                path: "/admin/categories",
                icon: Layers,
            },
            {
                label: "Brands",
                path: "/admin/brands",
                icon: Tag,
            },
            {
                label: "Products",
                path: "/admin/products",
                icon: Package,
            },
            {
                label: "Inventory",
                path: "/admin/inventory",
                icon: Warehouse,
            },
        ],
    },
    {
        title: "Sales",
        items: [
            {
                label: "Orders",
                path: "/admin/orders",
                icon: ShoppingCart,
            },
            {
                label: "Payments",
                path: "/admin/payments",
                icon: CreditCard,
            },
        ],
    },
    {
        title: "Management",
        items: [
            {
                label: "Administrators",
                path: "/admin/administrators",
                icon: Users,
            },
        ],
    },
];