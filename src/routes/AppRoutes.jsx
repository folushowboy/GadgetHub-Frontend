import { Routes, Route } from "react-router-dom";

import CustomerLayout from "../layouts/CustomerLayout";
import AdminLayout from "../layouts/AdminLayout";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";


// Customer pages
import Home from "../pages/customer/Home";
import Shop from "../pages/customer/Shop";
import Cart from "../pages/customer/Cart";
import ProductDetails from "../pages/customer/ProductDetails";
import Login from "../pages/customer/Login";
import Register from "../pages/customer/Register";
import Account from "../pages/customer/Account";


// Admin pages
import Dashboard from "../pages/admin/Dashboard";
import AdminLogin from "../pages/admin/AdminLogin";

import AdminPlaceholder from "../components/admin/common/AdminPlaceholder";
import Categories from "../pages/admin/Categories";
import Brands from "../pages/admin/Brands";
import Products from "../pages/admin/Products";
import CreateProduct from "../pages/admin/CreateProduct";
import EditProduct from "../pages/admin/EditProduct";
import AdminProductDetails from "../pages/admin/ProductDetails";

// General pages
import NotFound from "../pages/NotFound";
import AccessDenied from "../pages/AccessDenied";

import Checkout from "../pages/customer/Checkout";
import OrderDetails from "../pages/customer/OrderDetails";

import PaymentCallback from "../pages/customer/PaymentCallback";

import Orders from "../pages/customer/Orders";
import Wishlist from "../pages/customer/Wishlist";

import Inventory from "../pages/admin/Inventory";
import AdminOrders from "../pages/admin/Orders";
import AdminPayments from "../pages/admin/Payments";
import Administrators from "../pages/admin/Administrators";
import ImportProduct from "../pages/admin/ImportProduct";


function AppRoutes() {
    return (
        <Routes>

            {/* Customer layout */}
            <Route path="/" element={<CustomerLayout />}>

                {/* Public customer pages */}
                <Route index element={<Home />} />

                <Route
                    path="shop"
                    element={<Shop />}
                />

                <Route
                    path="products/:slug"
                    element={<ProductDetails />}
                />


                {/* Guest-only customer pages */}
                <Route element={<GuestRoute />}>

                    <Route
                        path="login"
                        element={<Login />}
                    />

                    <Route
                        path="register"
                        element={<Register />}
                    />

                </Route>


                {/* Protected customer pages */}
                <Route
                    element={
                        <ProtectedRoute allowedRole="Customer" />
                    }
                >

                    <Route
                        path="cart"
                        element={<Cart />}
                    />

                    <Route
                        path="wishlist"
                        element={<Wishlist />}
                    />

                    <Route
                        path="account"
                        element={<Account />}
                    />

                    <Route
                        path="checkout"
                        element={<Checkout />}
                    />

                    <Route path="orders" element={<Orders />} />

                    <Route
                        path="orders/:orderId"
                        element={<OrderDetails />}
                    />

                    <Route
                        path="payment/callback"
                        element={<PaymentCallback />}
                    />

                </Route>

            </Route>


            {/* Admin login */}
            <Route element={<GuestRoute />}>

                <Route
                    path="/admin/login"
                    element={<AdminLogin />}
                />

            </Route>


            {/* Protected admin pages */}
            <Route
                element={
                    <ProtectedRoute allowedRole="Admin" />
                }
            >
                <Route
                    path="/admin"
                    element={<AdminLayout />}
                >
                    <Route
                        index
                        element={<Dashboard />}
                    />

                    <Route
                        path="categories"
                        element={<Categories />}
                    />

                    <Route
                        path="brands"
                        element={<Brands />}
                    />

                    {/* Product Management */}

                    <Route
                        path="products"
                        element={<Products />}
                    />

                    <Route
                        path="products/create"
                        element={<CreateProduct />}
                    />

                    <Route
                        path="products/import"
                        element={<ImportProduct />}
                    />

                    <Route
                        path="products/:productId"
                        element={<AdminProductDetails />}
                    />

                    <Route
                        path="products/:productId/edit"
                        element={<EditProduct />}
                    />

                    <Route path="inventory" element={<Inventory />} />

                    <Route
                        path="orders"
                        element={
                            <AdminOrders />
                        }
                    />

                    <Route
                        path="payments"
                        element={
                            <AdminPayments />
                        }
                    />

                    <Route
                        path="administrators"
                        element={
                            <Administrators />
                        }
                    />



                    <Route
                        path="*"
                        element={<NotFound />}
                    />
                </Route>
            </Route>


            {/* General pages */}
            <Route
                path="/access-denied"
                element={<AccessDenied />}
            />

            <Route
                path="*"
                element={<NotFound />}
            />

        </Routes>
    );
}

export default AppRoutes;