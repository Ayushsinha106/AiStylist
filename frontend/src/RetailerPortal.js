import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { productsAPI } from "./api";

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
    default: "bg-zinc-50 text-zinc-900 hover:bg-zinc-50/90",
    outline: "border border-zinc-700 hover:bg-zinc-800 hover:text-zinc-50",
    ghost: "hover:bg-zinc-800 hover:text-zinc-50",
    secondary: "bg-zinc-800 text-zinc-50 hover:bg-zinc-700",
  };
  const sizes = {
    default: "h-10 px-4 py-2",
    icon: "h-10 w-10",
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

const CardDescription = ({ className = "", children, ...props }) => (
  <p className={`text-sm text-zinc-400 ${className}`} {...props}>
    {children}
  </p>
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

const Textarea = React.forwardRef(({ className = "", ...props }, ref) => (
  <textarea
    className={`flex min-h-[80px] w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    ref={ref}
    {...props}
  />
));

// --- ICONS ---
const UserIcon = (props) => (
  <svg
    {...props}
    xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const BotIcon = (props) => (
  <svg
    {...props}
    xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 1 1 8 0v4" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="8.5" cy="15.5" r=".5" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r=".5" fill="currentColor" />
  </svg>
);

const UploadIcon = (props) => (
  <svg
    {...props}
    xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const MenuIcon = (props) => (
  <svg
    {...props}
    xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CloseIcon = (props) => (
  <svg
    {...props}
    xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const PackageIcon = (props) => (
  <svg
    {...props}
    xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16.5 9.4l-9-5.19" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);
// --- END ICONS ---

// --- Dashboard Page (DYNAMIC) ---
const DashboardPage = ({ onNavigate }) => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    avgOrderValue: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Fetch real order data to calculate stats
  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        console.warn("No token found in localStorage for dashboard stats");
        setIsLoading(false);
        return;
      }

      try {
        console.log("Fetching dashboard stats from /orders/retailer");
        const response = await fetch(
          "https://aistylist-fuoi.onrender.com/orders/retailer",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        console.log("Dashboard stats response status:", response.status);

        if (response.ok) {
          const orders = await response.json();
          console.log("Dashboard stats - received orders:", orders.length);

          // 1. Calculate Total Sales
          const totalSales = orders.reduce(
            (sum, order) => sum + order.total,
            0,
          );

          // 2. Calculate Total Orders
          const totalOrders = orders.length;

          // 3. Calculate Average Order Value
          const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

          console.log("Dashboard stats calculated:", {
            totalSales,
            totalOrders,
            avgOrderValue,
          });

          setStats({
            totalSales,
            totalOrders,
            avgOrderValue,
          });
        } else {
          const errorData = await response.text();
          console.error(
            "Failed to fetch dashboard stats:",
            response.status,
            errorData,
          );
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();

    // Set up auto-refresh every 30 seconds
    const intervalId = setInterval(fetchStats, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const dashboardStats = [
    {
      id: 1,
      title: "Total Sales",
      value: `₹${stats.totalSales.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: "Lifetime", // Simplified for now
      changeType: "positive",
    },
    {
      id: 2,
      title: "Total Orders",
      value: stats.totalOrders.toLocaleString("en-IN"),
      change: "All time",
      changeType: "neutral",
    },
    {
      id: 3,
      title: "Avg. Order Value",
      value: `₹${stats.avgOrderValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: "Per Order",
      changeType: "positive",
    },
  ];

  const aiInsights = {
    keywords: [
      '"Oversized Linen Shirt"',
      '"Gender-neutral jewelry"',
      '"Sustainable activewear"',
    ],
    response:
      '"Stocking oversized linen shirts in neutral colors could boost your summer sales by up to 25% based on current trends."',
  };

  const actionItems = [
    {
      id: 1,
      label: "+ Add a new product",
      action: () => onNavigate("addProduct"),
    },
    {
      id: 2,
      label: "Check Inventory",
      action: () => onNavigate("inventory"),
    },
    {
      id: 3,
      label: "View Orders",
      action: () => onNavigate("orders"),
    },
  ];

  const getChangeColor = (type) => {
    return type === "positive"
      ? "text-green-400"
      : type === "negative"
        ? "text-red-400"
        : "text-zinc-400";
  };

  return (
    <div className="space-y-8">
      {/* Hero Section with Gradient */}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {dashboardStats.map((stat) => (
          <Card
            key={stat.id}
            className="bg-gradient-to-br from-zinc-900/80 to-zinc-950 border-zinc-700/50 hover:border-zinc-600 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10"
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">
                {stat.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                  <p className="text-zinc-500 text-sm">Calculating...</p>
                </div>
              ) : (
                <>
                  <p className="text-3xl font-bold mb-1 bg-gradient-to-r from-zinc-50 to-zinc-300 bg-clip-text text-transparent">
                    {stat.value}
                  </p>
                  <p className={`text-xs ${getChangeColor(stat.changeType)}`}>
                    {stat.change}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Insights Card */}
      <Card className="border-zinc-800 bg-gradient-to-br from-zinc-900/50 to-zinc-800/30 backdrop-blur-sm shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <BotIcon className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-xl">AI Strategic Advisor</CardTitle>
              <CardDescription className="text-zinc-400">
                Get AI-powered insights for your store
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50">
            <p className="font-semibold mb-2 text-blue-400 flex items-center gap-2">
              <span className="text-lg">💡</span> Just-in-Time Keywords
            </p>
            <ul className="space-y-2">
              {aiInsights.keywords.map((keyword, index) => (
                <li
                  key={index}
                  className="text-zinc-300 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  {keyword}
                </li>
              ))}
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20">
            <p className="font-semibold mb-2 text-purple-400">
              AI Recommendation:
            </p>
            <p className="text-zinc-300 leading-relaxed italic">
              {aiInsights.response}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// --- Product Insights Page (DYNAMIC WITH MANUAL TRIGGER) ---
const ProductInsightsPage = () => {
  const [insightData, setInsightData] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [error, setError] = useState("");

  const CACHE_KEY = "retailer_ai_insight_cache";
  const CACHE_DURATION = 1000 * 60 * 5; // 5 minutes

  // Check cache on mount
  useEffect(() => {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_DURATION) {
          setInsightData(data);
        }
      } catch (e) {
        sessionStorage.removeItem(CACHE_KEY);
      }
    }
  }, []);

  const handleGetAiInsight = async () => {
    setIsAiLoading(true);
    setError("");
    const token = localStorage.getItem("token");

    if (!token) {
      setError("You need to be logged in.");
      setIsAiLoading(false);
      return;
    }

    try {
      // Call the NEW specific endpoint for structured insights
      const response = await fetch(
        "https://aistylist-fuoi.onrender.com/agent/retailer-insights",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Failed to generate insights",
        );
      }

      setInsightData(data);

      // Save to cache
      sessionStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          data: data,
          timestamp: Date.now(),
        }),
      );
    } catch (err) {
      console.error("AI Error:", err);
      setError(err.message || "Could not generate insights. Please try again.");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Header Section */}
      <div className="flex flex-col items-center justify-center space-y-4 py-8">
        <h2 className="text-3xl font-bold text-center">AI Strategic Advisor</h2>
        <p className="text-zinc-400 text-center max-w-xl">
          Click the button below to have our AI agent analyze your current sales
          data, customer reviews, and inventory to generate actionable growth
          strategies.
        </p>

        {!insightData && !isAiLoading && (
          <Button
            size="default"
            className="px-8 py-6 text-lg bg-blue-600 hover:bg-blue-700"
            onClick={handleGetAiInsight}
          >
            Generate Product Insights
          </Button>
        )}

        {isAiLoading && (
          <div className="flex flex-col items-center space-y-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            <p className="text-zinc-400 animate-pulse">
              Analyzing sales patterns...
            </p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-900/30 border border-red-800 rounded-md text-red-200">
            {error}
          </div>
        )}
      </div>

      {/* 2. Results Section (Only visible if data exists) */}
      {insightData && (
        <>
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGetAiInsight}
              disabled={isAiLoading}
              className="text-zinc-400 hover:text-white"
            >
              Refresh Analysis
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-center text-2xl font-semibold">
                Product Performance Snapshot
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 rounded-lg border border-green-800 bg-green-900/20 p-4 text-center">
                  <p className="text-sm text-green-300 uppercase tracking-wide">
                    Star Performer
                  </p>
                  <p className="text-xl font-bold mt-2 text-white">
                    {insightData.best_performing}
                  </p>
                </div>
                <div className="flex-1 rounded-lg border border-red-800 bg-red-900/20 p-4 text-center">
                  <p className="text-sm text-red-300 uppercase tracking-wide">
                    Needs Attention
                  </p>
                  <p className="text-xl font-bold mt-2 text-white">
                    {insightData.worst_performing}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Strategic Market Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BotIcon className="h-5 w-5 text-blue-400" />
                  <p className="font-semibold text-lg">AI Insight</p>
                </div>
                <div className="p-6 rounded-md bg-zinc-800/50 border border-zinc-700 text-zinc-200 leading-relaxed">
                  {insightData.ai_insight}
                </div>
              </div>

              <div>
                <p className="font-semibold mb-3 text-lg">
                  Identified Market Gaps & Opportunities
                </p>
                <div className="grid gap-3 md:grid-cols-3">
                  {insightData.market_gaps &&
                    insightData.market_gaps.map((gap, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-md border border-zinc-700 bg-zinc-900 flex items-center justify-center text-center"
                      >
                        <span className="text-blue-300 font-medium">{gap}</span>
                      </div>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

// --- Inventory Page (CONNECTED & FILTERED via Backend) ---
const InventoryPage = ({ onNavigate }) => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    category: "",
    tags: "",
    material: "",
    care: "",
    origin: "",
    imageUrl: "",
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  useEffect(() => {
    const fetchInventory = async () => {
      setIsLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        console.error("No token found");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "https://aistylist-fuoi.onrender.com/products/my",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) throw new Error("Failed to fetch inventory");

        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error("Error loading inventory:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventory();
  }, []);

  const getStatus = (qty) => {
    if (qty === 0) return { label: "Out of Stock", color: "text-red-400" };
    if (qty < 10) return { label: "Low Stock", color: "text-yellow-400" };
    return { label: "In Stock", color: "text-green-400" };
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditData({
      name: item.name,
      description: item.description,
      price: item.price,
      quantity: item.quantity,
      category: item.category,
      tags: (item.tags || []).join(", "),
      material: item.other_info?.material || "",
      care: item.other_info?.care || "",
      origin: item.other_info?.origin || "",
      imageUrl: item.other_info?.imageUrl || "",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditData({
      name: "",
      description: "",
      price: "",
      quantity: "",
      category: "",
      tags: "",
      material: "",
      care: "",
      origin: "",
      imageUrl: "",
    });
  };

  const handleSaveEdit = async (productId) => {
    try {
      const token = localStorage.getItem("token");
      const payload = {
        name: editData.name,
        description: editData.description,
        price: parseFloat(editData.price),
        quantity: parseInt(editData.quantity),
        category: editData.category,
        tags: editData.tags
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t),
        other_info: {
          material: editData.material,
          care: editData.care,
          origin: editData.origin,
          imageUrl: editData.imageUrl,
        },
      };

      const response = await fetch(
        `https://aistylist-fuoi.onrender.com/products/${productId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) throw new Error("Failed to update product");

      const updatedProduct = await response.json();
      // Instantly update the UI with the response from backend
      setProducts(
        products.map((p) => (p.id === productId ? updatedProduct : p)),
      );
      setEditingId(null);
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product. Please try again.");
    }
  };

  const handleDelete = async (productId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://aistylist-fuoi.onrender.com/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) throw new Error("Failed to delete product");

      // Instantly remove from UI
      setProducts(products.filter((p) => p.id !== productId));
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold">Your Product Inventory</h1>
        <Button
          onClick={() => onNavigate("addProduct")}
          className="w-full sm:w-auto"
        >
          + Add New Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Stock</CardTitle>
        </CardHeader>
        <CardContent className="p-0 md:p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mb-4"></div>
              <p className="text-zinc-400">Loading inventory...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 space-y-4">
              <div className="p-4 rounded-full bg-zinc-800">
                <PackageIcon className="h-12 w-12 text-zinc-600" />
              </div>
              <h3 className="text-xl font-semibold">No Products Yet</h3>
              <p className="text-zinc-400 text-center max-w-md">
                Start by adding your first product to your inventory.
              </p>
              <Button
                onClick={() => onNavigate("addProduct")}
                className="mt-4 bg-blue-600 hover:bg-blue-700"
              >
                + Add Product
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {products.map((item) => {
                const status = getStatus(item.quantity);
                const isEditing = editingId === item.id;

                return (
                  <Card key={item.id} className="overflow-hidden">
                    {isEditing ? (
                      // Edit Form
                      <div className="p-6 space-y-6">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                          <h3 className="text-lg font-semibold">
                            Edit Product
                          </h3>
                          <button
                            onClick={handleCancelEdit}
                            className="text-zinc-400 hover:text-zinc-50"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Product Name */}
                          <div className="md:col-span-2">
                            <Label htmlFor="edit-name">Product Name</Label>
                            <Input
                              id="edit-name"
                              value={editData.name}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  name: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>

                          {/* Description */}
                          <div className="md:col-span-2">
                            <Label htmlFor="edit-description">
                              Description
                            </Label>
                            <Textarea
                              id="edit-description"
                              value={editData.description}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  description: e.target.value,
                                })
                              }
                              className="mt-1"
                              rows={3}
                            />
                          </div>

                          {/* Price */}
                          <div>
                            <Label htmlFor="edit-price">Price (₹)</Label>
                            <Input
                              id="edit-price"
                              type="number"
                              step="0.01"
                              value={editData.price}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  price: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>

                          {/* Quantity */}
                          <div>
                            <Label htmlFor="edit-quantity">Quantity</Label>
                            <Input
                              id="edit-quantity"
                              type="number"
                              value={editData.quantity}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  quantity: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>

                          {/* Category */}
                          <div>
                            <Label htmlFor="edit-category">Category</Label>
                            <Input
                              id="edit-category"
                              value={editData.category}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  category: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>

                          {/* Tags */}
                          <div>
                            <Label htmlFor="edit-tags">
                              Tags (comma-separated)
                            </Label>
                            <Input
                              id="edit-tags"
                              value={editData.tags}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  tags: e.target.value,
                                })
                              }
                              className="mt-1"
                              placeholder="casual, cotton, summer"
                            />
                          </div>

                          {/* Material */}
                          <div>
                            <Label htmlFor="edit-material">Material</Label>
                            <Input
                              id="edit-material"
                              value={editData.material}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  material: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>

                          {/* Origin */}
                          <div>
                            <Label htmlFor="edit-origin">Origin</Label>
                            <Input
                              id="edit-origin"
                              value={editData.origin}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  origin: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>

                          {/* Care Instructions */}
                          <div className="md:col-span-2">
                            <Label htmlFor="edit-care">Care Instructions</Label>
                            <Input
                              id="edit-care"
                              value={editData.care}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  care: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>

                          {/* Image URL */}
                          <div className="md:col-span-2">
                            <Label htmlFor="edit-imageUrl">Image URL</Label>
                            <Input
                              id="edit-imageUrl"
                              value={editData.imageUrl}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  imageUrl: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>
                        </div>

                        <div className="flex gap-3 pt-4 border-t border-zinc-800">
                          <Button
                            onClick={() => handleSaveEdit(item.id)}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                          >
                            Save Changes
                          </Button>
                          <Button
                            onClick={handleCancelEdit}
                            variant="outline"
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      // Product Card View
                      <div className="flex flex-col md:flex-row">
                        {/* Product Image */}
                        <div className="md:w-48 h-48 bg-zinc-800 flex-shrink-0">
                          {item.other_info?.imageUrl ? (
                            <img
                              src={item.other_info.imageUrl}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-600">
                              No Image
                            </div>
                          )}
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-xl font-semibold mb-1">
                                {item.name}
                              </h3>
                              <p className="text-sm text-zinc-400">
                                {item.category}
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-sm ${status.color} bg-zinc-800`}
                            >
                              {status.label}
                            </span>
                          </div>

                          <p className="text-zinc-300 mb-4 line-clamp-2">
                            {item.description}
                          </p>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <p className="text-xs text-zinc-500 mb-1">
                                Price
                              </p>
                              <p className="text-lg font-semibold">
                                ₹{item.price}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-zinc-500 mb-1">
                                Stock
                              </p>
                              <p className="text-lg font-semibold">
                                {item.quantity}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-zinc-500 mb-1">
                                Material
                              </p>
                              <p className="text-sm">
                                {item.other_info?.material || "N/A"}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-zinc-500 mb-1">
                                Origin
                              </p>
                              <p className="text-sm">
                                {item.other_info?.origin || "N/A"}
                              </p>
                            </div>
                          </div>

                          {item.tags && item.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {item.tags.map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-1 text-xs bg-zinc-800 rounded-full"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleEdit(item)}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              Edit Product
                            </Button>
                            <Button
                              onClick={() => setShowDeleteConfirm(item.id)}
                              variant="outline"
                              className="border-red-500 text-red-500 hover:bg-red-500/10"
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="max-w-md w-full mx-4">
            <CardHeader>
              <CardTitle>Confirm Deletion</CardTitle>
              <CardDescription>
                Are you sure you want to delete this product? This action cannot
                be undone.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3">
              <Button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                Delete
              </Button>
              <Button
                onClick={() => setShowDeleteConfirm(null)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

// --- Add Product Page (CONNECTED) ---
const AddProductPage = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    category: "",
    tags: "", // We'll split by comma
    material: "",
    care: "",
    origin: "",
    imageUrl: "", // Added Image URL field
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handlePublish = async () => {
    setIsLoading(true);
    setMessage("");

    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Error: Not logged in.");
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        category: formData.category,
        tags: formData.tags
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t),
        other_info: {
          material: formData.material,
          care: formData.care,
          origin: formData.origin,
          imageUrl: formData.imageUrl, // Send image URL in other_info
          price_history: [], // Default empty history
        },
      };

      const response = await fetch(
        "https://aistylist-fuoi.onrender.com/products/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to create product");
      }

      setMessage("Product published successfully!");
      setTimeout(() => onNavigate("inventory"), 1000);
    } catch (error) {
      console.error("Error creating product:", error);
      setMessage("Error: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={() => onNavigate("home")}>
        &larr; Back to Dashboard
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Enter The Product Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Image URL Input instead of File Upload */}
            <div className="space-y-2">
              <Label htmlFor="imageUrl">Product Image URL</Label>
              <Input
                id="imageUrl"
                placeholder="[https://example.com/image.jpg](https://example.com/image.jpg)"
                value={formData.imageUrl}
                onChange={handleChange}
              />
              <p className="text-xs text-zinc-500">
                *Paste a public image URL (e.g., from Unsplash) here.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                placeholder="e.g., Women's Linen Shirt"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Product Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your product..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price (₹)</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="49.99"
                  value={formData.price}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="100"
                  value={formData.quantity}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                placeholder="e.g., Men/Jackets"
                value={formData.category}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (Comma separated)</Label>
              <Input
                id="tags"
                placeholder="e.g., summer, linen, casual"
                value={formData.tags}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2 rounded-md border border-zinc-800 p-4 bg-zinc-900/50">
              <p className="font-semibold mb-2">Additional Details</p>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="material" className="text-xs">
                    Material
                  </Label>
                  <Input
                    id="material"
                    size="sm"
                    placeholder="e.g., 100% Cotton"
                    value={formData.material}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label htmlFor="care" className="text-xs">
                    Care Instructions
                  </Label>
                  <Input
                    id="care"
                    size="sm"
                    placeholder="e.g., Machine wash cold"
                    value={formData.care}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label htmlFor="origin" className="text-xs">
                    Origin
                  </Label>
                  <Input
                    id="origin"
                    size="sm"
                    placeholder="e.g., Made in India"
                    value={formData.origin}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {message && (
              <div
                className={`p-4 rounded-md border ${
                  message.startsWith("Error")
                    ? "bg-red-900/20 border-red-800 text-red-200"
                    : "bg-green-900/20 border-green-800 text-green-200"
                }`}
              >
                {message}
              </div>
            )}

            <Button
              className="w-full bg-blue-600 text-white hover:bg-blue-700"
              onClick={handlePublish}
              isLoading={isLoading}
            >
              {isLoading ? "Publishing..." : "Publish Product"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// --- Orders Page (CONNECTED) ---
const OrdersPage = ({ onNavigate }) => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const fetchOrders = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      console.error("No token found");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      console.log("Fetching orders from retailer endpoint...");
      const response = await fetch(
        "https://aistylist-fuoi.onrender.com/orders/retailer",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log("Response status:", response.status);

      if (!response.ok) {
        if (response.status === 403) {
          console.error(
            "403 Forbidden - You must be logged in as a RETAILER to view this page",
          );
          alert(
            "Access Denied: You must be logged in as a retailer to view orders. Please log in with a retailer account.",
          );
          setIsLoading(false);
          return;
        }
        // Handle cases where 404 means just "no orders found yet" instead of an error
        if (response.status === 404) {
          console.log("No orders found (404)");
          setOrders([]);
          setIsLoading(false);
          return;
        }
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`Failed to fetch orders: ${response.status}`);
      }

      const data = await response.json();
      console.log("Orders received:", data.length, "orders");
      console.log("Order data:", JSON.stringify(data, null, 2));
      setOrders(data);
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Authentication required");
      return;
    }

    setUpdatingOrderId(orderId);
    try {
      const response = await fetch(
        `https://aistylist-fuoi.onrender.com/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update status");
      }

      const updatedOrder = await response.json();

      // Update local state
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId ? updatedOrder : order,
        ),
      );

      alert(`Order status updated to ${newStatus.replace("_", " ")}`);
    } catch (error) {
      console.error("Error updating order status:", error);
      alert(`Failed to update status: ${error.message}`);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getNextStatus = (currentStatus) => {
    // Normalize status to match backend enum format (with underscores)
    const normalized = currentStatus?.toLowerCase().replace(/\s+/g, "_");

    const statusFlow = {
      processing: "in_transit",
      in_transit: "out_for_delivery",
      out_for_delivery: "delivered",
    };
    return statusFlow[normalized] || null;
  };

  const getStatusButtonText = (currentStatus) => {
    const nextStatus = getNextStatus(currentStatus);
    if (!nextStatus) return null;

    const labels = {
      in_transit: "Mark In Transit",
      out_for_delivery: "Mark Out for Delivery",
      delivered: "Mark Delivered",
    };
    return labels[nextStatus];
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusChipClasses = (status) => {
    const normalizedStatus = status?.toLowerCase() || "";
    switch (normalizedStatus) {
      case "processing":
        return "bg-blue-900 text-blue-200";
      case "in transit":
        return "bg-yellow-900 text-yellow-200";
      case "out for delivery":
        return "bg-orange-900 text-orange-200";
      case "delivered":
        return "bg-green-900 text-green-200";
      case "cancelled":
        return "bg-red-900 text-red-200";
      default:
        return "bg-zinc-700 text-zinc-200";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Order Management</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchOrders}
          disabled={isLoading}
          className="gap-2"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          {isLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-0 md:p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mb-4"></div>
              <p className="text-zinc-400">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 space-y-4">
              <div className="p-4 rounded-full bg-zinc-800">
                <PackageIcon className="h-12 w-12 text-zinc-600" />
              </div>
              <h3 className="text-xl font-semibold">No Orders Yet</h3>
              <p className="text-zinc-400 text-center max-w-md">
                Orders from customers will appear here once they purchase your
                products.
              </p>
              <Button onClick={() => onNavigate("inventory")} className="mt-4">
                View Inventory
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-zinc-700">
                      <th className="p-2 lg:p-4">Order ID</th>
                      <th className="p-2 lg:p-4">Customer</th>
                      <th className="p-2 lg:p-4">Date</th>
                      <th className="p-2 lg:p-4">Total</th>
                      <th className="p-2 lg:p-4">Status</th>
                      <th className="p-2 lg:p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const nextStatus = getNextStatus(order.status);
                      const buttonText = getStatusButtonText(order.status);

                      return (
                        <tr key={order.id} className="border-b border-zinc-800">
                          <td className="p-2 lg:p-4">#{order.orderId}</td>
                          <td className="p-2 lg:p-4">
                            {order.customerInfo?.fullName || "Guest"}
                          </td>
                          <td className="p-2 lg:p-4">
                            {new Date(order.orderDate).toLocaleDateString(
                              "en-IN",
                              { timeZone: "Asia/Kolkata" },
                            )}
                          </td>
                          <td className="p-2 lg:p-4">
                            ₹
                            {order.total.toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="p-2 lg:p-4">
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusChipClasses(
                                order.status,
                              )}`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="p-2 lg:p-4">
                            {buttonText && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  updateOrderStatus(order.id, nextStatus)
                                }
                                disabled={updatingOrderId === order.id}
                              >
                                {updatingOrderId === order.id
                                  ? "Updating..."
                                  : buttonText}
                              </Button>
                            )}
                            {!buttonText && (
                              <span className="text-zinc-500 text-sm">
                                Complete
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden space-y-4 p-4">
                {orders.map((order) => {
                  const nextStatus = getNextStatus(order.status);
                  const buttonText = getStatusButtonText(order.status);

                  return (
                    <Card key={order.id} className="bg-zinc-800/50">
                      <CardHeader className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <CardTitle className="text-lg">
                              #{order.orderId}
                            </CardTitle>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ml-2 ${getStatusChipClasses(
                              order.status,
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <CardDescription>
                          {order.customerInfo?.fullName || "Guest"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="p-4 pt-0 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Date:</span>
                          <span className="font-medium">
                            {new Date(order.orderDate).toLocaleDateString(
                              "en-IN",
                              { timeZone: "Asia/Kolkata" },
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Total:</span>
                          <span className="font-medium text-lg">
                            ₹
                            {order.total.toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                        {buttonText && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full mt-4"
                            onClick={() =>
                              updateOrderStatus(order.id, nextStatus)
                            }
                            disabled={updatingOrderId === order.id}
                          >
                            {updatingOrderId === order.id
                              ? "Updating..."
                              : buttonText}
                          </Button>
                        )}
                        {!buttonText && (
                          <div className="w-full mt-4 text-center py-2 text-zinc-500 text-sm">
                            Order Complete
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// --- Retailer Portal Main Component ---
function RetailerPortalContent() {
  const [activePage, setActivePage] = useState("home"); // 'home', 'insights', 'inventory', 'orders', 'addProduct'

  const navItems = [
    { id: "home", label: "Home" },
    { id: "insights", label: "Product Insights" },
    { id: "inventory", label: "Inventory" },
    { id: "orders", label: "Orders" },
  ];

  const renderPage = () => {
    switch (activePage) {
      case "home":
        return <DashboardPage onNavigate={setActivePage} />;
      case "insights":
        return <ProductInsightsPage />;
      case "inventory":
        return <InventoryPage onNavigate={setActivePage} />;
      case "orders":
        return <OrdersPage onNavigate={setActivePage} />;
      case "addProduct":
        return <AddProductPage onNavigate={setActivePage} />;
      default:
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  const handleNavClick = (pageId) => {
    setActivePage(pageId);
  };

  const activePageLabel =
    navItems.find((item) => item.id === activePage)?.label || "Home";

  return (
    <div className="relative flex flex-col min-h-screen w-full bg-zinc-950 text-zinc-50 font-sans selection:bg-blue-500/30 overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      </div>

      {/* --- Navbar --- */}
      <header className="sticky top-0 z-10 border-b border-zinc-800 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 backdrop-blur-xl bg-opacity-90 shadow-lg">
        <div className="flex h-16 items-center justify-between px-6 md:px-10">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <img
                src="/Brand Logo.png"
                alt="Brand Logo"
                className="h-8 w-8 object-contain drop-shadow-lg"
              />
              <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                AI Stylist
              </span>
            </div>

            {/* Navigation Items */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant="ghost"
                  className={`transition-all ${
                    activePage === item.id
                      ? "bg-zinc-800 text-zinc-50 font-semibold"
                      : "text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800/50"
                  }`}
                  onClick={() => handleNavClick(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Mobile Navigation Dropdown */}
            <div className="md:hidden relative group">
              <Button variant="ghost" size="icon" className="hover:bg-zinc-800">
                <MenuIcon className="h-5 w-5" />
              </Button>
              <div className="absolute right-0 mt-2 w-48 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="py-2">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        activePage === item.id
                          ? "bg-zinc-800 text-zinc-50 font-semibold"
                          : "text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800/50"
                      }`}
                      onClick={() => handleNavClick(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Link to="/RetailerProfile">
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-zinc-800"
                title="Profile"
              >
                <UserIcon className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="relative flex-1 z-10">
        <div className="p-4 md:p-8 max-w-[1400px] mx-auto">{renderPage()}</div>
      </main>
    </div>
  );
}

export default function RetailerPortal() {
  return <RetailerPortalContent />;
}
