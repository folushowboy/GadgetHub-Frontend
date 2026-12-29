import { Link } from "react-router-dom";
import logo from "../../assets/logo/GadgetHub-Logo.png";
function Logo({ to = "/", className = "" }) {
  return (
    <Link to={to} className="inline-flex items-center">
      <img
  src={logo}
  alt="GadgetHub"
  className={`h-20 w-20 scale-[1.8] object-contain ${className}`}
/>
    </Link>
  );
}

export default Logo;