import React, { useState, useEffect } from "react";
import { reviewsAPI, authAPI } from "./api";

// Re-export CartPage component
// All UI components (Button, Card, etc.) are imported from CustomerHomePage.js context
export const CartPage = ({ onNavigate, cart, onRemoveFromCart, onUpdateQuantity, cartCount, onCartClick, onOrdersClick, Button, Card, CardHeader, CardTitle, CardContent, ShoppingCartIcon, TrashIcon, AppHeader }) => {
  // Group items by ID and count quantities
  const groupedCart = cart.reduce((acc, item) => {
    const existing = acc.find(i => i.id === item.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      acc.push({ ...item, quantity: 1 });
    }
    return acc;
  }, []);

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleCheckout = () => {
    onNavigate("checkout");
  };

  return (
    <div className="flex h-screen flex-col">
      <AppHeader
        title="Shopping Cart"
        showBack={true}
        onNavigate={onNavigate}
        backTarget="home"
        cartCount={cartCount}
        onCartClick={onCartClick}
        onOrdersClick={onOrdersClick}
      />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-4xl">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingCartIcon className="h-24 w-24 text-zinc-600 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
              <p className="text-zinc-400 mb-6">Add some items to get started!</p>
              <Button onClick={() => onNavigate("home")}>
                Continue Shopping
              </Button>
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-bold mb-6">Shopping Cart ({cart.length} items)</h1>
              <div className="space-y-4 mb-6">
                {groupedCart.map((item) => (
                  <Card key={item.id} className="overflow-hidden">
                    <div className="flex gap-4 p-4">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-24 w-24 rounded-lg object-cover flex-shrink-0"
                        onError={(e) => {
                          e.target.src = "https://placehold.co/200x200/ccc/black?text=No+Image";
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold truncate">{item.name}</h3>
                        <p className="text-sm text-zinc-400 mb-2">{item.category}</p>
                        <p className="text-xl font-bold text-blue-600">{item.priceDisplay}</p>
                        
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3 mt-3">
                          <span className="text-sm text-zinc-400">Quantity:</span>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => onUpdateQuantity(item.id, -1)}
                            >
                              -
                            </Button>
                            <span className="w-8 text-center font-semibold">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => onUpdateQuantity(item.id, 1)}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="flex-shrink-0"
                          onClick={() => onRemoveFromCart(item.id)}
                        >
                          <TrashIcon className="h-5 w-5 text-red-500" />
                        </Button>
                        <p className="text-lg font-bold text-blue-600">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
              
              {/* Cart Summary */}
              <Card className="bg-zinc-800 sticky bottom-0">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Total</CardTitle>
                    <span className="text-2xl font-bold text-blue-600">
                      ₹{total.toFixed(2)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" size="default" onClick={handleCheckout}>
                    Proceed to Checkout
                  </Button>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

// OrdersPage - displays list of all orders
export const OrdersPage = ({ onNavigate, orders, cartCount, onCartClick, onOrdersClick, onViewOrder, onReviewProduct, Button, Card, CardContent, PackageIcon, AppHeader, onRefreshOrders }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [reviewedProducts, setReviewedProducts] = useState({});

  // Check review status for all delivered orders
  useEffect(() => {
    const checkReviewStatus = async () => {
      const customerId = authAPI.getUserIdFromToken();
      if (!customerId) return;

      const reviewStatus = {};
      
      for (const order of orders) {
        if (order.status === 'Delivered' && order.items) {
          for (const item of order.items) {
            try {
              const result = await reviewsAPI.checkCustomerReview(item.product_id, customerId);
              reviewStatus[item.product_id] = result.has_reviewed;
            } catch (error) {
              console.error(`Error checking review for product ${item.product_id}:`, error);
            }
          }
        }
      }
      
      setReviewedProducts(reviewStatus);
    };

    if (orders.length > 0) {
      checkReviewStatus();
    }
  }, [orders]);

  const handleManualRefresh = async () => {
    if (onRefreshOrders) {
      setIsRefreshing(true);
      await onRefreshOrders();
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const sortedOrders = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

  return (
    <div className="flex h-screen flex-col">
      <AppHeader
        title="My Orders"
        showBack={true}
        onNavigate={onNavigate}
        backTarget="home"
        cartCount={cartCount}
        onCartClick={onCartClick}
        onOrdersClick={onOrdersClick}
      />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-4xl">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <PackageIcon className="h-24 w-24 text-zinc-600 mb-4" />
              <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
              <p className="text-zinc-400 mb-6">Start shopping to see your orders here!</p>
              <Button onClick={() => onNavigate("home")}>
                Start Shopping
              </Button>
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-bold mb-2">Your Orders</h1>
              <div className="flex items-center justify-between mb-8">
                <p className="text-zinc-400">{orders.length} order{orders.length > 1 ? 's' : ''} placed</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleManualRefresh}
                  disabled={isRefreshing}
                  className="gap-2"
                >
                  <svg className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {isRefreshing ? "Refreshing..." : "Refresh"}
                </Button>
              </div>
              <div className="space-y-6">
                {sortedOrders.map((order) => {
                  const getExpectedDelivery = () => {
                    if (order.status === 'Delivered') {
                      return `Delivered on ${new Date(order.deliveredDate).toLocaleDateString('en-IN', { 
                        day: 'numeric',
                        month: 'short',
                        timeZone: 'Asia/Kolkata'
                      })}`;
                    }
                    const deliveryDate = new Date(order.orderDate);
                    deliveryDate.setDate(deliveryDate.getDate() + 7);
                    return `Expected by ${deliveryDate.toLocaleDateString('en-IN', { 
                      day: 'numeric',
                      month: 'short',
                      timeZone: 'Asia/Kolkata'
                    })}`;
                  };

                  return (
                    <Card key={order.orderId} className="overflow-hidden hover:shadow-lg hover:shadow-zinc-900/50 transition-all border-zinc-800">
                      <CardContent className="p-0">
                        <div className="bg-zinc-900/50 px-6 py-4 border-b border-zinc-800">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 flex-wrap">
                                <h3 className="font-semibold text-base">ORDER #{order.orderId}</h3>
                                <span className="text-xs text-zinc-500">•</span>
                                <span className="text-sm text-zinc-400">
                                  {new Date(order.orderDate).toLocaleDateString('en-IN', { 
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                    timeZone: 'Asia/Kolkata'
                                  })}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                order.status === 'Delivered' ? 'text-green-600 bg-green-950 border-green-900' :
                                order.status === 'Out for Delivery' ? 'text-blue-600 bg-blue-950 border-blue-900' :
                                order.status === 'In Transit' ? 'text-yellow-600 bg-yellow-950 border-yellow-900' :
                                order.status === 'Processing' ? 'text-orange-600 bg-orange-950 border-orange-900' :
                                'text-zinc-400 bg-zinc-900 border-zinc-800'
                              }`}>
                                {order.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="p-6">
                          <div className="space-y-4">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex gap-4 pb-4 border-b border-zinc-800 last:border-0 last:pb-0">
                                <img
                                  src={item.product_image_url || item.imageUrl}
                                  alt={item.product_name || item.name}
                                  className="h-20 w-20 rounded-lg object-cover flex-shrink-0 bg-zinc-900"
                                  onError={(e) => {
                                    e.target.src = "https://placehold.co/100x100/27272a/71717a?text=Product";
                                  }}
                                />
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-medium text-sm mb-1 line-clamp-2">{item.product_name || item.name}</h4>
                                  <p className="text-xs text-zinc-400 mb-2">Quantity: {item.quantity}</p>
                                  <p className="text-sm font-semibold">₹{((item.price_at_purchase || item.price) * item.quantity).toFixed(2)}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="mt-6 pt-4 border-t border-zinc-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex items-center gap-2 text-sm">
                              <PackageIcon className="h-4 w-4 text-zinc-400" />
                              <span className="text-zinc-300">{getExpectedDelivery()}</span>
                            </div>
                            <div className="flex gap-3">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onViewOrder(order);
                                }}
                                className="flex-1 md:flex-none"
                              >
                                Track Order
                              </Button>
                              {order.status === 'Delivered' && order.items && order.items.length > 0 && (
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // Navigate to review page with first product
                                    if (onReviewProduct && !reviewedProducts[order.items[0].product_id]) {
                                      onReviewProduct(order.items[0], order);
                                    }
                                  }}
                                  disabled={reviewedProducts[order.items[0].product_id]}
                                  className="flex-1 md:flex-none"
                                >
                                  {reviewedProducts[order.items[0].product_id] ? 'Already Reviewed' : 'Rate & Review'}
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

// OrderTrackingPage - displays order tracking details
export const OrderTrackingPage = ({ onNavigate, order, cartCount, onCartClick, onOrdersClick, Card, CardHeader, CardTitle, CardDescription, CardContent, AppHeader }) => {
  const trackingSteps = [
    { status: "Order Placed", date: order.orderDate, completed: true },
    { status: "Processing", date: order.processingDate, completed: ["Processing", "In Transit", "Out for Delivery", "Delivered"].includes(order.status) },
    { status: "In Transit", date: order.transitDate, completed: ["In Transit", "Out for Delivery", "Delivered"].includes(order.status) },
    { status: "Out for Delivery", date: order.deliveryDate, completed: ["Out for Delivery", "Delivered"].includes(order.status) },
    { status: "Delivered", date: order.deliveredDate, completed: order.status === "Delivered" },
  ];

  const getEstimatedDelivery = () => {
    if (order.status === "Delivered") return order.deliveredDate;
    const orderDate = new Date(order.orderDate);
    const estimatedDate = new Date(orderDate);
    estimatedDate.setDate(estimatedDate.getDate() + 5);
    return estimatedDate.toISOString();
  };

  return (
    <div className="flex h-screen flex-col">
      <AppHeader
        title="Track Order"
        showBack={true}
        onNavigate={onNavigate}
        backTarget="orders"
        cartCount={cartCount}
        onCartClick={onCartClick}
        onOrdersClick={onOrdersClick}
      />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-4xl">
                    <Card className="mb-6">
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={`${item.id}-${item.quantity}`} className="flex gap-4">
                    <img
                      src={item.product_image_url || item.imageUrl}
                      alt={item.product_name || item.name}
                      className="h-20 w-20 rounded-lg object-cover"
                      onError={(e) => {
                        e.target.src = "https://placehold.co/200x200/ccc/black?text=No+Image";
                      }}
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.product_name || item.name}</h3>
                      <p className="text-sm text-zinc-400">Quantity: {item.quantity}</p>
                      <p className="text-sm font-semibold text-blue-600">
                        ₹{((item.price_at_purchase || item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery Address</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm space-y-1">
                <p className="font-semibold">{order.customerInfo.fullName}</p>
                <p className="text-zinc-300">{order.customerInfo.address}</p>
                <p className="text-zinc-300">{order.customerInfo.city} - {order.customerInfo.zipCode}</p>
                <p className="text-zinc-300">Phone: {order.customerInfo.phone}</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Order #{order.orderId}</CardTitle>
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                  order.status === "Delivered" ? "bg-green-600" :
                  order.status === "Out for Delivery" ? "bg-blue-600" :
                  order.status === "In Transit" ? "bg-yellow-600" :
                  "bg-orange-600"
                }`}>
                  {order.status}
                </span>
              </div>
              <CardDescription>
                Placed on {new Date(order.orderDate).toLocaleDateString('en-IN', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  timeZone: 'Asia/Kolkata'
                })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-300">
                {order.status === "Delivered" 
                  ? `Delivered on ${new Date(order.deliveredDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}` 
                  : `Estimated Delivery: ${new Date(getEstimatedDelivery()).toLocaleDateString('en-IN', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      timeZone: 'Asia/Kolkata'
                    })}`
                }
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Tracking Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {trackingSteps.map((step, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        step.completed ? "bg-green-600" : "bg-zinc-800"
                      }`}>
                        {step.completed ? (
                          <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <span className="text-zinc-500">{index + 1}</span>
                        )}
                      </div>
                      {index < trackingSteps.length - 1 && (
                        <div className={`w-0.5 h-12 ${step.completed ? "bg-green-600" : "bg-zinc-800"}`} />
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <h3 className={`font-semibold ${step.completed ? "text-zinc-50" : "text-zinc-500"}`}>
                        {step.status}
                      </h3>
                      {step.completed && step.date && (
                        <p className="text-sm text-zinc-400">
                          {new Date(step.date).toLocaleDateString('en-IN', { 
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            timeZone: 'Asia/Kolkata'
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>


        </div>
      </main>
    </div>
  );
};

// CheckoutPage - handles checkout and payment
export const CheckoutPage = ({ onNavigate, cart, cartCount, onCartClick, onPlaceOrder, onOrdersClick, savedCustomerInfo, savedAddresses, Button, Card, CardHeader, CardTitle, CardContent, Input, AppHeader }) => {
  const [useNewAddress, setUseNewAddress] = useState(savedAddresses.length === 0);
  const [selectedAddressId, setSelectedAddressId] = useState(savedAddresses.length > 0 ? savedAddresses[0].id : null);
  
  const [formData, setFormData] = useState({
    fullName: savedCustomerInfo?.fullName || "",
    email: savedCustomerInfo?.email || "",
    phone: savedCustomerInfo?.phone || "",
    address: savedAddresses.length > 0 && !useNewAddress ? savedAddresses[0].address : "",
    city: savedAddresses.length > 0 && !useNewAddress ? savedAddresses[0].city : "",
    zipCode: savedAddresses.length > 0 && !useNewAddress ? (savedAddresses[0].zipCode || savedAddresses[0].zip_code) : "",
    paymentMethod: "cod",
  });

  useEffect(() => {
    if (!useNewAddress && selectedAddressId) {
      const selectedAddr = savedAddresses.find(addr => addr.id === selectedAddressId);
      if (selectedAddr) {
        setFormData(prev => ({
          ...prev,
          address: selectedAddr.address,
          city: selectedAddr.city,
          zipCode: selectedAddr.zipCode || selectedAddr.zip_code,
        }));
      }
    } else if (useNewAddress) {
      setFormData(prev => ({
        ...prev,
        address: "",
        city: "",
        zipCode: "",
      }));
    }
  }, [useNewAddress, selectedAddressId, savedAddresses]);

  const [errors, setErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);

  const groupedCart = cart.reduce((acc, item) => {
    const existing = acc.find(i => i.id === item.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      acc.push({ ...item, quantity: 1 });
    }
    return acc;
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
  const shipping = subtotal > 5000 ? 0 : 150;
  const tax = subtotal * 0.05;
  const total = subtotal + shipping + tax;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName?.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email?.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    if (!formData.phone?.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ""))) {
      newErrors.phone = "Phone number must be 10 digits";
    }
    if (!formData.address?.trim()) newErrors.address = "Address is required";
    if (!formData.city?.trim()) newErrors.city = "City is required";
    if (!formData.zipCode?.trim()) {
      newErrors.zipCode = "ZIP code is required";
    } else if (!/^\d{6}$/.test(formData.zipCode)) {
      newErrors.zipCode = "ZIP code must be 6 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) {
      return;
    }

    setIsProcessing(true);
    
    setTimeout(() => {
      setIsProcessing(false);
      onPlaceOrder(formData, total);
    }, 2000);
  };

  return (
    <div className="flex h-screen flex-col">
      <AppHeader
        title="Checkout"
        showBack={true}
        onNavigate={onNavigate}
        backTarget="cart"
        cartCount={cartCount}
        onCartClick={onCartClick}
        onOrdersClick={onOrdersClick}
      />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold mb-6">Checkout</h1>
          
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Full Name *</label>
                    <Input
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      className={errors.fullName ? "border-red-500" : ""}
                    />
                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                  </div>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium mb-2">Email *</label>
                      <Input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="john@example.com"
                        className={errors.email ? "border-red-500" : ""}
                      />
                      {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone *</label>
                      <Input
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="9876543210"
                        className={errors.phone ? "border-red-500" : ""}
                      />
                      {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Shipping Address</CardTitle>
                    {savedAddresses.length > 0 && !useNewAddress && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setUseNewAddress(true)}
                      >
                        + Add New Address
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {savedAddresses.length > 0 && !useNewAddress && (
                    <div className="space-y-3 mb-4">
                      <label className="block text-sm font-medium mb-2">Select Delivery Address</label>
                      {savedAddresses.map((addr) => (
                        <label
                          key={addr.id}
                          className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedAddressId === addr.id
                              ? 'border-blue-600 bg-blue-950/20'
                              : 'border-zinc-800 hover:bg-zinc-800/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="selectedAddress"
                            value={addr.id}
                            checked={selectedAddressId === addr.id}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-sm mb-1">{addr.label}</p>
                            <p className="text-sm text-zinc-300">{addr.address}</p>
                            <p className="text-sm text-zinc-400">{addr.city}, {addr.zipCode || addr.zip_code}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}

                  {useNewAddress && savedAddresses.length > 0 && (
                    <div className="mb-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setUseNewAddress(false);
                          setSelectedAddressId(savedAddresses[0].id);
                        }}
                      >
                        ← Use Saved Address
                      </Button>
                    </div>
                  )}

                  {(useNewAddress || savedAddresses.length === 0) && (
                    <>
                      <div>
                        <label className="block text-sm font-medium mb-2">Address *</label>
                        <Input
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          placeholder="Street address, P.O. box, company name"
                          className={errors.address ? "border-red-500" : ""}
                        />
                        {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                      </div>
                      
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium mb-2">City *</label>
                          <Input
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            placeholder="Mumbai"
                            className={errors.city ? "border-red-500" : ""}
                          />
                          {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">ZIP Code *</label>
                          <Input
                            name="zipCode"
                            value={formData.zipCode}
                            onChange={handleInputChange}
                            placeholder="400001"
                            className={errors.zipCode ? "border-red-500" : ""}
                          />
                          {errors.zipCode && <p className="text-red-500 text-xs mt-1">{errors.zipCode}</p>}
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <label className="flex items-center justify-between gap-3 p-3 border border-zinc-800 rounded-lg opacity-50 cursor-not-allowed bg-zinc-900/50">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="card"
                        disabled
                        className="w-4 h-4"
                      />
                      <span className="text-zinc-400">Credit / Debit Card</span>
                    </div>
                    <span className="text-xs text-yellow-500 font-medium">Coming Soon</span>
                  </label>
                  
                  <label className="flex items-center justify-between gap-3 p-3 border border-zinc-800 rounded-lg opacity-50 cursor-not-allowed bg-zinc-900/50">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="upi"
                        disabled
                        className="w-4 h-4"
                      />
                      <span className="text-zinc-400">UPI</span>
                    </div>
                    <span className="text-xs text-yellow-500 font-medium">Coming Soon</span>
                  </label>
                  
                  <label className="flex items-center gap-3 p-3 border border-blue-600 rounded-lg cursor-pointer hover:bg-zinc-800/50 bg-blue-950/20">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === "cod"}
                      onChange={handleInputChange}
                      className="w-4 h-4"
                    />
                    <span className="font-medium">Cash on Delivery</span>
                  </label>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {groupedCart.map((item) => (
                      <div key={item.id} className="flex gap-3 text-sm">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-16 w-16 rounded object-cover flex-shrink-0"
                          onError={(e) => {
                            e.target.src = "https://placehold.co/100x100/ccc/black?text=No+Image";
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{item.name}</p>
                          <p className="text-zinc-400">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-zinc-800 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Shipping</span>
                      <span>{shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Tax (5%)</span>
                      <span>₹{tax.toFixed(2)}</span>
                    </div>
                    <div className="border-t border-zinc-800 pt-2 flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-blue-600">₹{total.toFixed(2)}</span>
                    </div>
                  </div>

                  {shipping > 0 && (
                    <p className="text-xs text-zinc-400 text-center">
                      Add ₹{(5000 - subtotal).toFixed(2)} more for FREE shipping!
                    </p>
                  )}

                  <Button 
                    className="w-full" 
                    size="default" 
                    onClick={handlePlaceOrder}
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing..." : "Place Order"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// ReviewPage - allows customer to rate and review a product
export const ReviewPage = ({ onNavigate, product, order, cartCount, onCartClick, onOrdersClick, Button, Card, CardHeader, CardTitle, CardContent, Input, AppHeader }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = async () => {
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }
    
    if (!reviewText.trim()) {
      alert('Please write a review');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Get customer ID from token
      const customerId = authAPI.getUserIdFromToken();
      if (!customerId) {
        alert('Please log in to submit a review');
        onNavigate('home');
        return;
      }

      // Submit review to backend
      await reviewsAPI.createReview(
        product.product_id,
        customerId,
        rating,
        reviewText
      );
      
      alert('Thank you for your review!');
      onNavigate('orders');
    } catch (error) {
      console.error('Error submitting review:', error);
      alert(error.message || 'Failed to submit review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen flex-col">
      <AppHeader
        title="Write a Review"
        showBack={true}
        onNavigate={onNavigate}
        backTarget="orders"
        cartCount={cartCount}
        onCartClick={onCartClick}
        onOrdersClick={onOrdersClick}
      />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Rate Your Purchase</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Product Info */}
              <div className="flex gap-4 p-4 bg-zinc-900/50 rounded-lg">
                <img
                  src={product.product_image_url || product.imageUrl}
                  alt={product.product_name || product.name}
                  className="h-20 w-20 rounded-lg object-cover flex-shrink-0"
                  onError={(e) => {
                    e.target.src = "https://placehold.co/100x100/27272a/71717a?text=Product";
                  }}
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{product.product_name || product.name}</h3>
                  <p className="text-sm text-zinc-400">Order #{order.orderId}</p>
                  <p className="text-sm text-zinc-400">
                    Delivered on {new Date(order.deliveredDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                  </p>
                </div>
              </div>

              {/* Star Rating */}
              <div className="space-y-3">
                <label className="block text-sm font-medium">Your Rating *</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <svg
                        className={`h-10 w-10 ${
                          star <= (hoverRating || rating)
                            ? 'fill-yellow-500 text-yellow-500'
                            : 'fill-none text-zinc-600'
                        }`}
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                        />
                      </svg>
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <p className="text-sm text-zinc-400">
                    {rating === 1 && 'Poor'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Good'}
                    {rating === 4 && 'Very Good'}
                    {rating === 5 && 'Excellent'}
                  </p>
                )}
              </div>

              {/* Review Text */}
              <div className="space-y-3">
                <label className="block text-sm font-medium">Your Review *</label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience with this product..."
                  rows={6}
                  className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent resize-none"
                />
                <p className="text-xs text-zinc-500">
                  {reviewText.length} characters
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => onNavigate('orders')}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitReview}
                  className="flex-1"
                  disabled={isSubmitting || rating === 0 || !reviewText.trim()}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};
