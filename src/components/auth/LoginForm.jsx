import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { LoaderCircle, CircleAlert } from "lucide-react";
import toast from "react-hot-toast";

import FormInput from "../common/FormInput";
import PasswordInput from "../common/PasswordInput";

import { useAuth } from "../../hooks/useAuth";

import {
  loginCustomer,
  loginAdmin,
} from "../../services/authService";

import { authValidation } from "../../utils/authValidation";
import { getApiErrorMessage } from "../../utils/apiError";


function LoginForm({ role = "Customer" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const isAdminLogin = role === "Admin";


  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onTouched",

    defaultValues: {
      email: "",
      password: "",
    },
  });


  const loginMutation = useMutation({

    mutationFn: async (credentials) => {
      const authData = isAdminLogin
        ? await loginAdmin(credentials)
        : await loginCustomer(credentials);

      if (authData?.role !== role) {
        throw new Error("Unexpected account role.");
      }

      login(authData);

      return authData;
    },

    onSuccess: (authData) => {
      toast.success(
        `Welcome back, ${authData.firstName}!`
      );

      const defaultDestination = isAdminLogin
        ? "/admin"
        : "/account";

      const requestedPath =
        location.state?.from?.pathname;

      const requestedSearch =
        location.state?.from?.search || "";

      const isInternalPath =
        typeof requestedPath === "string" &&
        requestedPath.startsWith("/") &&
        !requestedPath.startsWith("//") &&
        !requestedPath.includes("\\");

      const isAllowedDestination =
        isInternalPath &&
        (
          isAdminLogin
            ? (
                requestedPath === "/admin" ||
                requestedPath.startsWith("/admin/")
              ) &&
              requestedPath !== "/admin/login"
            : !requestedPath.startsWith("/admin") &&
              !["/login", "/register"].includes(requestedPath)
        );

      navigate(
        isAllowedDestination
          ? `${requestedPath}${requestedSearch}`
          : defaultDestination,
        { replace: true }
      );
    },

  });


  function onSubmit(values) {
    loginMutation.mutate({
      email: values.email.trim(),
      password: values.password,
    });
  }


  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
    >

      {loginMutation.isError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <CircleAlert
            size={19}
            className="shrink-0"
          />

          <p>
            {loginMutation.error?.response
              ? getApiErrorMessage(
                  loginMutation.error,
                  "Unable to log in."
                )
              : loginMutation.error?.isAxiosError
                ? getApiErrorMessage(loginMutation.error)
                : "Unable to establish an authentication session."}
          </p>

        </div>
      )}

      <FormInput
        label="Email Address"
        name="email"
        type="email"
        placeholder="Enter your email address"
        autoComplete="email"
        registration={register(
          "email",
          authValidation.email
        )}
        error={errors.email?.message}
      />

      <PasswordInput
        placeholder="Enter your password"
        autoComplete="current-password"
        registration={register(
          "password",
          authValidation.loginPassword
        )}
        error={errors.password?.message}
      />

      <button
        type="submit"
        disabled={loginMutation.isPending}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >

        {loginMutation.isPending && (
          <LoaderCircle
            size={19}
            className="animate-spin"
          />
        )}

        {loginMutation.isPending
          ? "Signing In..."
          : "Sign In"}

      </button>

    </form>
  );
}

export default LoginForm;