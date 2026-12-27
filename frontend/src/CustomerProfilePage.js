import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// --- We will fetch details from backend and add them here for now it's hardcoded  ---

const customerDetails = {
  name: "John Doe",
  gender: "Male",
  height: "5'10\"",
  age: "25",
  phone: "",
  address: "",
  city: "",
  zipCode: "",
  bust: "40",
  waist: "32",
  hips: "38",
  inseam: "30",
  shoulder: "18",
};

const Button = ({
  variant = "default",
  size = "default",
  className = "",
  children,
  ...props
}) => {
  // Destructure asChild from props, and collect the rest
  const { asChild, ...restProps } = props;

  const variants = {
    default: "bg-zinc-50 text-zinc-900 hover:bg-zinc-50/90",
    outline:
      "border border-zinc-800 bg-transparent hover:bg-zinc-800 hover:text-zinc-50",
    secondary: "bg-zinc-800 text-zinc-50 hover:bg-zinc-800/80",
    link: "text-blue-400 underline-offset-4 hover:underline",
    destructive: "bg-red-600 text-zinc-50 hover:bg-red-700",
  };
  const sizes = {
    default: "h-10 px-4 py-2",
    lg: "h-11 rounded-md px-8",
    sm: "h-9 rounded-md px-3",
  };
  const classes = `inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ${
    variants[variant]
  } ${sizes[size] || sizes.default} ${className}`;

  if (asChild) {
    const child = React.Children.only(children);
    return React.cloneElement(child, {
      className: `${classes} ${child.props.className || ""}`,
      ...restProps, // Pass the *rest* of the props, excluding asChild
    });
  }

  return (
    <button className={classes} {...restProps}>
      {children}
    </button>
  );
};

const Card = ({ className = "", children, ...props }) => (
  <div
    className={`rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-50 shadow-md ${className}`}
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

// Helper component for displaying a detail
const DetailRow = ({ label, value }) => (
  <div className="flex justify-between py-2 text-sm border-b border-zinc-800/50 last:border-0">
    <span className="text-zinc-400">{label}</span>
    <span className="font-semibold text-zinc-100">{value}</span>
  </div>
);

// --- Customer Profile Page Component ---

// 1. Rename the main component
function CustomerProfilePageContent({ onNavigate, onLogout }) {
  const [details, setDetails] = useState(customerDetails);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        return;
      }

      try {
        const response = await fetch(
          "https://aistylist-fuoi.onrender.com/customer/profile",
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

        setDetails({
          name: data.name,
          gender: data.gender,
          height: data.height,
          age: data.age,
          phone: data.phone || "Not provided",
          address: data.address || "Not provided",
          city: data.city || "Not provided",
          zipCode: data.zipCode || data.zip_code || "Not provided",
          bust: data.bust,
          waist: data.waist,
          hips: data.hips,
          inseam: data.inseam,
          shoulder: data.shoulder_width, // Mapped from backend 'shoulder_width'
        });
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    };

    fetchProfile();
  }, []);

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
              onClick={() =>
                onNavigate
                  ? onNavigate("home")
                  : (window.location.href = "/#/CustomerHomePage")
              }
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
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Home
            </Button>
            <h2 className="absolute left-1/2 transform -translate-x-1/2 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              My Profile
            </h2>
            <Button
              variant="destructive"
              size="sm"
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600"
              onClick={() => {
                if (onLogout) {
                  onLogout();
                } else {
                  localStorage.removeItem("token");
                  localStorage.removeItem("access_token");
                  window.location.href = "/";
                }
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
          <div className="max-w-4xl mx-auto">
            {/* Profile Card */}
            <Card className="border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 shadow-2xl">
              <CardHeader className="border-b border-zinc-800 py-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-blue-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    Profile
                  </CardTitle>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
                  >
                    <Link to="/CustomerDetails">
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
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Personal Details Section */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-zinc-300 flex items-center gap-2">
                      Personal
                    </h4>
                    <div className="bg-zinc-900/50 rounded-lg p-3 space-y-2 border border-zinc-800/50 backdrop-blur-sm">
                      <DetailRow label="Name" value={details.name} />
                      <DetailRow label="Age" value={`${details.age} years`} />
                      <DetailRow label="Gender" value={details.gender} />
                      <DetailRow label="Height" value={details.height} />
                    </div>
                  </div>

                  {/* Contact Information Section */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-zinc-300 flex items-center gap-2">
                      Contact
                    </h4>
                    <div className="bg-zinc-900/50 rounded-lg p-3 space-y-2 border border-zinc-800/50 backdrop-blur-sm">
                      <DetailRow label="Phone" value={details.phone} />
                      <DetailRow label="City" value={details.city} />
                      <DetailRow label="Address" value={details.address} />
                      <DetailRow label="Zip Code" value={details.zipCode} />
                    </div>
                  </div>
                </div>

                {/* Measurements Section - Full Width */}
                <div className="space-y-3 mt-6">
                  <h4 className="font-semibold text-zinc-300 flex items-center gap-2">
                    Measurements
                    <span className="text-xs text-zinc-500 font-normal">
                      (inches)
                    </span>
                  </h4>
                  <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-800/50 backdrop-blur-sm">
                    <div className="grid md:grid-cols-3 gap-x-6">
                      <DetailRow label="Bust/Chest" value={details.bust} />
                      <DetailRow label="Waist" value={details.waist} />
                      <DetailRow label="Hips" value={details.hips} />
                      <DetailRow label="Inseam" value={details.inseam} />
                      <DetailRow label="Shoulder" value={details.shoulder} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. Create a new default export that wraps the component in HashRouter
// This provides the necessary context for <Link> to work in the preview environment.
export default function CustomerProfilePage(props) {
  return <CustomerProfilePageContent {...props} />;
}
