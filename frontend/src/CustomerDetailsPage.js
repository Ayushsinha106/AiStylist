import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  MapPin,
  Ruler,
  Save,
  ArrowLeft,
  Loader2,
  Phone,
  Calendar,
  Navigation,
} from "lucide-react";

// --- UI COMPONENTS ---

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
    default:
      "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg hover:shadow-blue-500/50 hover:scale-[1.02]",
    outline: "border border-zinc-700 hover:bg-zinc-800 hover:text-zinc-50",
    ghost: "hover:bg-zinc-800/50 text-zinc-400 hover:text-white",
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
      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
};

const InputGroup = ({ icon: Icon, label, className = "", ...props }) => (
  <div className={`space-y-0.5 ${className}`}>
    {label && (
      <label className="text-xs font-medium text-zinc-300">{label}</label>
    )}
    <div className="relative group">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-400 transition-colors">
        <Icon className="h-4 w-4" />
      </div>
      <input
        className="flex h-9 w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-9 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50 transition-all duration-300 hover:border-zinc-600"
        {...props}
      />
    </div>
  </div>
);

const SelectGroup = ({
  icon: Icon,
  label,
  options = [],
  className = "",
  ...props
}) => (
  <div className={`space-y-0.5 ${className}`}>
    {label && (
      <label className="text-xs font-medium text-zinc-300">{label}</label>
    )}
    <div className="relative group">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-400 transition-colors">
        <Icon className="h-4 w-4" />
      </div>
      <select
        className="flex h-9 w-full rounded-xl border border-zinc-700 bg-zinc-900/80 pl-9 pr-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50 transition-all duration-300 hover:border-zinc-600 appearance-none"
        {...props}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-zinc-900 text-zinc-100"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </div>
  </div>
);

const SectionHeader = ({ title, icon: Icon }) => (
  <div className="flex items-center justify-center gap-2 mb-3 pb-2 border-b border-zinc-800/50">
    <div className="p-1 rounded-lg bg-blue-500/10 text-blue-400">
      <Icon className="w-4 h-4" />
    </div>
    <h3 className="text-base font-semibold text-zinc-200">{title}</h3>
  </div>
);

// --- MAIN PAGE COMPONENT ---

export default function CustomerDetailsPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  // State for all form fields
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [height, setHeight] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [bustChest, setBustChest] = useState("");
  const [waist, setWaist] = useState("");
  const [hips, setHips] = useState("");
  const [inseam, setInseam] = useState("");
  const [shoulderWidth, setShoulderWidth] = useState("");

  // On component mount, load data from sessionStorage
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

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

        if (response.ok) {
          const data = await response.json();
          console.log("Fetched profile data:", data);
          setName(data.name || "");
          setAge(data.age || "");
          setGender(data.gender || "");
          setPhone(data.phone || "");
          setAddress(data.address || "");
          setCity(data.city || "");
          setZipCode(data.zipCode || data.zip_code || "");
          setHeight(data.height || "");
          setBustChest(data.bust || "");
          setWaist(data.waist || "");
          setHips(data.hips || "");
          setInseam(data.inseam || "");
          setShoulderWidth(data.shoulder_width || "");

          if (data.name) {
            setMessage("Profile loaded successfully.");
          }
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsLoading(true);

    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("You are not logged in. Please log in again.");
      setIsLoading(false);
      return;
    }

    const payload = {
      name: name,
      age: age.toString(),
      gender: gender,
      phone: phone,
      address: address,
      city: city,
      zipCode: zipCode,
      height: parseFloat(height) || 0,
      bust: parseFloat(bustChest) || 0,
      waist: parseFloat(waist) || 0,
      hips: parseFloat(hips) || 0,
      inseam: parseFloat(inseam) || 0,
      shoulder_width: parseFloat(shoulderWidth) || 0,
    };

    try {
      const response = await fetch(
        "https://aistylist-fuoi.onrender.com/customer/profile",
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
        throw new Error(data.detail || "Failed to save profile.");
      }

      console.log("Profile updated:", data);
      sessionStorage.setItem("customerDetails", JSON.stringify(payload));
      setMessage("Details saved successfully! Redirecting...");

      setTimeout(() => {
        navigate("/CustomerHomePage");
      }, 1500);
    } catch (err) {
      console.error("Save Error:", err);
      setMessage(err.message || "Error: Could not save details.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-zinc-950 flex flex-col items-center overflow-x-hidden font-sans text-zinc-100 selection:bg-purple-500/30">
      {/* --- Background Effects --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      </div>

      {/* --- Navbar --- */}
      <div className="relative z-10 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-lg sticky top-0">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              className="border-zinc-700 hover:border-blue-500/50 hover:bg-zinc-800 text-zinc-100"
              asChild
            >
              <Link to="/CustomerProfile">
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

      {/* --- Main Content --- */}
      <div className="relative z-10 w-full max-w-6xl px-4 py-3">
        <div className="bg-gradient-to-br from-zinc-900/80 to-zinc-950 border border-zinc-700/50 rounded-2xl shadow-xl backdrop-blur-sm p-5">
          <div className="border-b border-zinc-800/50 pb-3 mb-4 text-center">
            <h2 className="text-xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-bold mb-1">
              Tell Us About Yourself
            </h2>
            <p className="text-zinc-400 text-xs">
              This helps our AI find your perfect fit.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Basic Info */}
            <div>
              <SectionHeader title="Basic Information" icon={User} />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <InputGroup
                  icon={User}
                  label="Full Name"
                  placeholder="e.g. Alex Smith"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <InputGroup
                  icon={Calendar}
                  label="Age"
                  type="number"
                  placeholder="e.g. 25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />
                <SelectGroup
                  icon={User}
                  label="Gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  options={[
                    { value: "", label: "Select gender..." },
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                    { value: "prefer-not-to-say", label: "Prefer not to say" },
                  ]}
                  required
                />
                <InputGroup
                  icon={Ruler}
                  label="Height (cm)"
                  type="number"
                  placeholder="e.g. 175"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Contact & Address */}
            <div>
              <SectionHeader title="Contact & Address" icon={MapPin} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputGroup
                  icon={Phone}
                  label="Phone Number"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <InputGroup
                  icon={Navigation}
                  label="City"
                  placeholder="e.g. New York"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
                <InputGroup
                  icon={MapPin}
                  label="Zip Code"
                  placeholder="e.g. 10001"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  required
                />
                <div className="md:col-span-3">
                  <InputGroup
                    icon={MapPin}
                    label="Address"
                    placeholder="e.g. 123 Main Street, Apt 4B"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Measurements */}
            <div>
              <SectionHeader title="Body Measurements (cm)" icon={Ruler} />
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <InputGroup
                  icon={Ruler}
                  label="Bust/Chest"
                  type="number"
                  placeholder="90"
                  value={bustChest}
                  onChange={(e) => setBustChest(e.target.value)}
                />
                <InputGroup
                  icon={Ruler}
                  label="Waist"
                  type="number"
                  placeholder="80"
                  value={waist}
                  onChange={(e) => setWaist(e.target.value)}
                />
                <InputGroup
                  icon={Ruler}
                  label="Hips"
                  type="number"
                  placeholder="95"
                  value={hips}
                  onChange={(e) => setHips(e.target.value)}
                />
                <InputGroup
                  icon={Ruler}
                  label="Inseam"
                  type="number"
                  placeholder="78"
                  value={inseam}
                  onChange={(e) => setInseam(e.target.value)}
                />
                <InputGroup
                  icon={Ruler}
                  label="Shoulder Width"
                  type="number"
                  placeholder="45"
                  value={shoulderWidth}
                  onChange={(e) => setShoulderWidth(e.target.value)}
                />
              </div>
            </div>

            {/* Messages & Action */}
            <div className="pt-4 border-t border-zinc-800/50">
              {message && (
                <div
                  className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${
                    message.includes("Error") || message.includes("not logged")
                      ? "bg-red-500/10 text-red-200 border border-red-500/20"
                      : "bg-green-500/10 text-green-200 border border-green-500/20"
                  }`}
                >
                  {message}
                </div>
              )}

              <Button type="submit" className="w-full" isLoading={isLoading}>
                {!isLoading && <Save className="w-4 h-4 mr-2" />}
                {isLoading ? "Saving..." : "Save & Continue"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
