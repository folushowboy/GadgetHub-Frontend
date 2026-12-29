import { Link } from "react-router-dom";

import AuthCard from "../../components/auth/AuthCard";
import LoginForm from "../../components/auth/LoginForm";

function Login() {
  return (
    <AuthCard
      title="Welcome Back"
      description="Sign in to your GadgetHub account to continue shopping."
      footer={
        <>
          Don't have an account?{" "}

          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            Create Account
          </Link>
        </>
      }
    >

      <LoginForm role="Customer" />

    </AuthCard>
  );
}

export default Login;