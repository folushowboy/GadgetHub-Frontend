import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { LoaderCircle, CircleAlert } from "lucide-react";
import toast from "react-hot-toast";

import AuthCard from "../../components/auth/AuthCard";
import FormInput from "../../components/common/FormInput";
import PasswordInput from "../../components/common/PasswordInput";

import { registerCustomer } from "../../services/authService";
import { authValidation } from "../../utils/authValidation";
import { getApiErrorMessage } from "../../utils/apiError";


function Register() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    mode: "onTouched",

    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
  });


  const registrationMutation = useMutation({

    mutationFn: registerCustomer,

    onSuccess: (response) => {
      toast.success(
        response?.message || "Account created successfully."
      );

      navigate("/login", {
        replace: true,
      });
    },

  });


  function onSubmit(values) {
    const payload = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim(),
      password: values.password,
    };

    registrationMutation.mutate(payload);
  }


  return (
    <AuthCard
      title="Create an Account"
      description="Join GadgetHub and discover premium technology."
      footer={
        <>
          Already have an account?{" "}

          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            Sign In
          </Link>
        </>
      }
    >

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >

        {registrationMutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert
              size={19}
              className="shrink-0"
            />

            <p>
              {getApiErrorMessage(
                registrationMutation.error
              )}
            </p>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">

          <FormInput
            label="First Name"
            name="firstName"
            placeholder="First name"
            autoComplete="given-name"
            registration={register(
              "firstName",
              authValidation.firstName
            )}
            error={errors.firstName?.message}
          />

          <FormInput
            label="Last Name"
            name="lastName"
            placeholder="Last name"
            autoComplete="family-name"
            registration={register(
              "lastName",
              authValidation.lastName
            )}
            error={errors.lastName?.message}
          />

        </div>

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

        <FormInput
          label="Phone Number"
          name="phoneNumber"
          type="tel"
          placeholder="08012345678"
          autoComplete="tel"
          registration={register(
            "phoneNumber",
            authValidation.phoneNumber
          )}
          error={errors.phoneNumber?.message}
        />

        <PasswordInput
          placeholder="Create a strong password"
          autoComplete="new-password"
          registration={register(
            "password",
            authValidation.registerPassword
          )}
          error={errors.password?.message}
        />

        <PasswordInput
          label="Confirm Password"
          name="confirmPassword"
          placeholder="Confirm your password"
          autoComplete="new-password"
          registration={register("confirmPassword", {
            required: "Please confirm your password.",

            validate: (value) =>
              value === getValues("password") ||
              "Passwords do not match.",
          })}
          error={errors.confirmPassword?.message}
        />

        <button
          type="submit"
          disabled={registrationMutation.isPending}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >

          {registrationMutation.isPending && (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          )}

          {registrationMutation.isPending
            ? "Creating Account..."
            : "Create Account"}

        </button>

      </form>

    </AuthCard>
  );
}

export default Register;