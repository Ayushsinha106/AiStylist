import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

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
    destructive: "bg-red-600 text-zinc-50 hover:bg-red-700",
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
// --- End Mock UI Components ---

// --- Helper Component for Profile ---
const DetailRow = ({ label, value }) => (
  <div className="flex justify-between py-2 text-sm border-b border-zinc-800/50 last:border-0">
    <span className="text-zinc-400">{label}</span>
    <span className="font-semibold text-zinc-100">{value || "-"}</span>
  </div>
);

// --- Retailer Profile Page Component ---
function RetailerProfilePageContent() {
  const [details, setDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      if (!token) {
        setError("You are not logged in.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "https://aistylist-fuoi.onrender.com/retailer/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch profile data");
        }

        const data = await response.json();
        setDetails(data); // Expecting { store_name, phone, address }
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Could not load profile. Please check your connection.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-zinc-950 text-zinc-50">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-50 border-t-transparent" />
        <span className="ml-3">Loading profile...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-zinc-950 p-4 text-center text-zinc-50">
        <p className="mb-4 text-red-400">{error}</p>
        <Button asChild variant="outline">
          <Link to="/">Go to Login</Link>
        </Button>
      </div>
    );
  }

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
              <Link to="/RetailerPortal">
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
                Home
              </Link>
            </Button>
            <h2 className="absolute left-1/2 transform -translate-x-1/2 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              My Profile
            </h2>
            <Button
              variant="destructive"
              size="sm"
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600"
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("access_token");
                window.location.href = "/";
              }}
            >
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
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="grid gap-6 md:grid-cols-1 max-w-4xl mx-auto">
            {/* Store Information Card */}
            <Card className="bg-gradient-to-br from-zinc-900/80 to-zinc-950 border-zinc-700/50 shadow-xl backdrop-blur-sm">
              <CardHeader className="border-b border-zinc-800/50 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-bold">
                    Store Information
                  </CardTitle>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="border-zinc-700 hover:border-blue-500/50 hover:bg-zinc-800"
                  >
                    <Link to="/RetailerDetails">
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
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                      Edit
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-1">
                  <DetailRow label="Store Name" value={details?.store_name} />
                  <DetailRow label="Phone" value={details?.phone} />
                  <DetailRow label="Address" value={details?.address} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RetailerProfilePage() {
  return <RetailerProfilePageContent />;
}
