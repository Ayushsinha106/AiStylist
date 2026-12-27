import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Loader2,
  ArrowLeft,
  UserPlus,
  User,
  Store,
} from "lucide-react";

// --- UI COMPONENTS ---

const Button = ({
  variant = "default",
  className = "",
  children,
  isLoading,
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center rounded-xl text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 disabled:opacity-50 disabled:pointer-events-none";

  const variants = {
    default:
      "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02]",
    outline:
      "border border-zinc-700 bg-transparent hover:bg-zinc-800 text-zinc-300 hover:text-white",
    ghost: "hover:bg-zinc-800/50 text-zinc-400 hover:text-white",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} h-12 px-6 ${className}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
};

const InputGroup = ({ icon: Icon, ...props }) => (
  <div className="relative group">
    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-purple-400 transition-colors">
      <Icon className="h-5 w-5" />
    </div>
    <input
      className="flex h-12 w-full rounded-xl border border-zinc-800 bg-zinc-900/50 px-10 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 focus-visible:border-purple-500/50 transition-all duration-300 hover:border-zinc-700"
      {...props}
    />
  </div>
);

// --- MAIN PAGE COMPONENT ---

export default function RegisterPage() {
  const [userType, setUserType] = useState("customer"); // 'customer' or 'retailer'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // 1. Validation
    if (password !== confirmPassword) {
      setError("Passwords don't match!");
      setIsLoading(false);
      return;
    }

    try {
      // 2. Prepare payload
      const payload = {
        email: email.trim(),
        password: password,
        role: userType,
      };

      console.log("Sending payload:", payload);

      // 3. API Call
      const response = await fetch(
        "https://aistylist-fuoi.onrender.com/auth/register/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        let errorMessage = "Registration failed";
        if (data.detail) {
          if (Array.isArray(data.detail)) {
            errorMessage = data.detail
              .map((err) => err.msg || err.message)
              .join(", ");
          } else {
            errorMessage = data.detail;
          }
        }
        throw new Error(errorMessage);
      }

      // 4. Success
      console.log("Registration successful:", data);
      const token = data.access_token || data.token;
      if (token) {
        localStorage.setItem("access_token", token);
        localStorage.setItem("token", token);
      }

      if (userType === "customer") {
        navigate("/CustomerDetails");
      } else {
        navigate("/RetailerDetails");
      }
    } catch (err) {
      console.error("Error:", err);
      if (err.message.includes("Failed to fetch")) {
        setError("Could not connect to backend. Ensure server is running.");
      } else {
        setError(err.message || "Something went wrong.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-zinc-950 flex flex-col items-center justify-center overflow-hidden font-sans text-zinc-100 selection:bg-purple-500/30">
      {/* --- Background Effects --- */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
      <div className="absolute bottom-0 -right-4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>

      {/* --- Card Container --- */}
      <div className="relative z-10 w-full max-w-md px-4">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center text-sm text-zinc-500 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>

        <div className="backdrop-blur-xl bg-zinc-900/60 border border-zinc-800/50 rounded-2xl shadow-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-zinc-800/50 border border-zinc-700 mb-4 shadow-inner">
              <UserPlus className="w-6 h-6 text-purple-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Create Account
            </h1>
            <p className="text-sm text-zinc-400 mt-2">
              Join us today! Select your account type below.
            </p>
          </div>

          {/* User Type Selection */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setUserType("customer")}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 ${
                userType === "customer"
                  ? "bg-purple-500/10 border-purple-500/50 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]"
                  : "bg-zinc-800/30 border-zinc-700/50 text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300"
              }`}
            >
              <User className="w-6 h-6 mb-2" />
              <span className="text-xs font-medium">Customer</span>
            </button>
            <button
              type="button"
              onClick={() => setUserType("retailer")}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 ${
                userType === "retailer"
                  ? "bg-purple-500/10 border-purple-500/50 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]"
                  : "bg-zinc-800/30 border-zinc-700/50 text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300"
              }`}
            >
              <Store className="w-6 h-6 mb-2" />
              <span className="text-xs font-medium">Retailer</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleRegister} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300 ml-1">
                Email Address
              </label>
              <InputGroup
                icon={Mail}
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300 ml-1">
                Password
              </label>
              <InputGroup
                icon={Lock}
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300 ml-1">
                Confirm Password
              </label>
              <InputGroup
                icon={Lock}
                id="confirm-password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 flex items-start gap-3">
                <div className="text-red-400 mt-0.5">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <p className="text-xs text-red-200">{error}</p>
              </div>
            )}

            <Button type="submit" className="w-full mt-2" isLoading={isLoading}>
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center pt-6 border-t border-zinc-800/50">
            <p className="text-sm text-zinc-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-purple-400 hover:text-purple-300 transition-colors hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
