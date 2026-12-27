import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

// --- UI Components ---
const Button = ({
  variant = "default",
  size = "default",
  className = "",
  children,
  isLoading,
  ...props
}) => {
  const { asChild, ...restProps } = props;
  const variants = {
    default: "bg-zinc-50 text-zinc-900 hover:bg-zinc-50/90",
    outline: "border border-zinc-700 hover:bg-zinc-800 hover:text-zinc-50",
    ghost: "hover:bg-zinc-800 hover:text-zinc-50",
    secondary: "bg-zinc-800 text-zinc-50 hover:bg-zinc-700",
  };
  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-md px-3",
  };
  const classes = `inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ${
    variants[variant]
  } ${sizes[size] || sizes.default} ${className}`;

  if (asChild) {
    const child = React.Children.only(children);
    return React.cloneElement(child, {
      className: `${classes} ${child.props.className || ""}`,
      ...restProps,
    });
  }

  return (
    <button className={classes} disabled={isLoading} {...restProps}>
      {isLoading ? (
        <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
      ) : null}
      {children}
    </button>
  );
};

const Card = ({ className = "", children, ...props }) => (
  <div
    className={`rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-50 shadow-sm ${className}`}
    {...props}
  >
    {children}
  </div>
);

const CardHeader = ({ className = "", children, ...props }) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`} {...props}>
    {children}
  </div>
);

const CardTitle = ({ className = "", children, ...props }) => (
  <h3
    className={`text-lg font-semibold leading-none tracking-tight ${className}`}
    {...props}
  >
    {children}
  </h3>
);

const CardContent = ({ className = "", children, ...props }) => (
  <div className={`p-6 pt-0 ${className}`} {...props}>
    {children}
  </div>
);

const Input = React.forwardRef(({ className = "", ...props }, ref) => (
  <input
    className={`flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-50 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    ref={ref}
    {...props}
  />
));

const Label = ({ className = "", children, ...props }) => (
  <label
    className={`text-sm font-medium leading-none text-zinc-300 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
    {...props}
  >
    {children}
  </label>
);
// --- End UI Components ---

// --- Retailer Details Page Component ---
function RetailerDetailsPageContent() {
  const navigate = useNavigate();

  // State for form fields
  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // 1. Get Token
    const token = localStorage.getItem("token");
    if (!token) {
      setError("You are not logged in.");
      setIsLoading(false);
      return;
    }

    // 2. Prepare Payload
    const payload = {
      store_name: storeName.trim(),
      phone: phone.trim(),
      address: address.trim(),
    };

    try {
      // 3. Call API
      const response = await fetch(
        "https://aistylist-fuoi.onrender.com/retailer/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to update profile.");
      }

      console.log("Retailer profile updated:", data);

      // 4. Navigate to Portal
      navigate("/RetailerPortal");
    } catch (err) {
      console.error("Save Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col h-screen w-full bg-zinc-950 text-zinc-50 font-sans selection:bg-blue-500/30 overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      </div>

      {/* Navbar */}
      <div className="relative z-10 flex-shrink-0 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              className="border-zinc-700 hover:border-blue-500/50 hover:bg-zinc-800 text-zinc-100"
              asChild
            >
              <Link to="/RetailerProfile">
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                Back
              </Link>
            </Button>
            <h2 className="absolute left-1/2 transform -translate-x-1/2 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Edit Profile
            </h2>
            <div className="w-20"></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 overflow-y-auto flex items-center justify-center p-4">
        <Card className="w-full max-w-lg bg-gradient-to-br from-zinc-900/80 to-zinc-950 border-zinc-700/50 shadow-xl backdrop-blur-sm">
          <CardHeader className="border-b border-zinc-800/50 pb-4">
            <CardTitle className="text-2xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-bold">
              Store Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSave} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="storeName">Store Name</Label>
                <Input
                  id="storeName"
                  placeholder="e.g., Doe's Fashion Hub"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="bg-zinc-900/80 border-zinc-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="e.g., 5551234"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-zinc-900/80 border-zinc-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Store Address</Label>
                <Input
                  id="address"
                  placeholder="e.g., 123 Main St, New Delhi"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="bg-zinc-900/80 border-zinc-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50"
                  required
                />
              </div>

              {error && (
                <div className="rounded-md bg-red-900/50 p-3 text-sm text-red-200 border border-red-800 text-center">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 shadow-lg hover:shadow-blue-500/50 transition-all duration-300"
                size="default"
                isLoading={isLoading}
              >
                {isLoading ? "Saving..." : "Save & Continue"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function RetailerDetailsPage() {
  return <RetailerDetailsPageContent />;
}
