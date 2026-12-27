import React, { useState, useRef, useEffect } from "react";
import {
  cartAPI,
  ordersAPI,
  addressesAPI,
  customerAPI,
  agentAPI,
  authAPI,
  productsAPI,
} from "./api";
import CustomerProfilePage from "./CustomerProfilePage";
import {
  CartPage as CartPageComponent,
  OrdersPage as OrdersPageComponent,
  OrderTrackingPage as OrderTrackingPageComponent,
  CheckoutPage as CheckoutPageComponent,
  ReviewPage as ReviewPageComponent,
} from "./Order";
import { ChatPage as ChatPageComponent } from "./ChatPage";
import { HomePage as HomePageComponent } from "./pages/HomePage";
import { ProductPage as ProductPageComponent } from "./pages/ProductPage";
import { VirtualTryOnPage } from "./pages/VirtualTryOnPage";
import { VirtualTryOnDemoPage } from "./pages/VirtualTryOnDemoPage";
import {
  BotIcon,
  ShoppingCartIcon,
  UserIcon,
  SendIcon,
  ArrowLeftIcon,
  StarIcon,
  TrashIcon,
  PackageIcon,
  BellIcon,
  SearchIcon,
  FilterIcon,
  XIcon,
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Avatar,
  AvatarFallback,
  StarRating,
  AppHeader,
  ProductCard,
  ChatProductCard,
} from "./components/UIComponents";

// --- Main App Component ---
// This component manages which page is currently visible.
export default function CustomerHomePage() {
  const [currentPage, setCurrentPage] = useState("home"); // 'home', 'chat', 'product', 'cart', 'checkout', 'orders'
  const [previousPage, setPreviousPage] = useState("home"); // To track where we came from
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedProductForReview, setSelectedProductForReview] =
    useState(null);
  const [selectedProductForTryOn, setSelectedProductForTryOn] = useState(null);
  const [selectedOrderForReview, setSelectedOrderForReview] = useState(null);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [savedCustomerInfo, setSavedCustomerInfo] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [quickChatMessage, setQuickChatMessage] = useState(null);
  const [orderSuccessModal, setOrderSuccessModal] = useState(null);

  // Data State
  const [allProducts, setAllProducts] = useState({});
  const [trendingIds, setTrendingIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch cart from database on mount
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          // If not logged in, clear cart to avoid showing other user's items
          setCart([]);
          return;
        }

        const cartData = await cartAPI.getCart();
        // Transform backend cart format to frontend format
        const transformedCart = cartData.flatMap((item) =>
          Array(item.quantity).fill({
            id: item.product_id,
            name: item.product_name,
            price: item.product_price,
            imageUrl: item.product_image_url,
          }),
        );
        setCart(transformedCart);
      } catch (error) {
        console.error("Error fetching cart:", error);
        // Clear cart on error to avoid showing wrong user's items
        setCart([]);
      }
    };
    fetchCart();
  }, []);

  // Fetch orders from database on mount
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          // Not logged in - don't show any orders from localStorage
          // Orders should only be shown for logged-in users
          setOrders([]);
          return;
        }

        // Fetch orders from backend for logged-in user
        const ordersData = await ordersAPI.getOrders();
        setOrders(ordersData);

        // Clear any old localStorage orders since we're using backend now
        localStorage.removeItem("orders");
      } catch (error) {
        // If unauthorized, clear the invalid token
        if (
          error.message?.includes("401") ||
          error.message?.includes("Unauthorized")
        ) {
          console.log("Invalid token, clearing authentication");
          localStorage.removeItem("access_token");
          localStorage.removeItem("orders");
        }
        // Don't show orders if there's an error - only show for authenticated users
        setOrders([]);
      }
    };
    fetchOrders();
  }, []);

  // Function to refresh orders (for manual refresh and auto-refresh)
  const refreshOrders = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const ordersData = await ordersAPI.getOrders();
      setOrders(ordersData);
      console.log("Orders refreshed successfully");
    } catch (error) {
      console.error("Error refreshing orders:", error);
    }
  };

  // Fetch addresses from database on mount
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          const saved = localStorage.getItem("savedAddresses");
          setSavedAddresses(saved ? JSON.parse(saved) : []);
          return;
        }

        const addressesData = await addressesAPI.getAddresses();
        setSavedAddresses(addressesData);
      } catch (error) {
        console.error("Error fetching addresses (using local storage):", error);
        const saved = localStorage.getItem("savedAddresses");
        setSavedAddresses(saved ? JSON.parse(saved) : []);
      }
    };
    fetchAddresses();
  }, []);

  // Fetch customer profile info
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          const saved = localStorage.getItem("customerInfo");
          setSavedCustomerInfo(saved ? JSON.parse(saved) : null);
          return;
        }

        const profile = await customerAPI.getProfile();
        if (profile.name) {
          setSavedCustomerInfo({
            fullName: profile.name,
            email: "", // Will be fetched from user token
            phone: profile.phone || "",
          });

          // If profile has address info, add it to savedAddresses
          if (
            profile.address &&
            profile.city &&
            (profile.zipCode || profile.zip_code)
          ) {
            const profileAddress = {
              id: "profile-address",
              label: "Current Address",
              address: profile.address,
              city: profile.city,
              zipCode: profile.zipCode || profile.zip_code,
            };

            // Add profile address to savedAddresses if not already there
            setSavedAddresses((prev) => {
              const exists = prev.some(
                (addr) =>
                  addr.address === profileAddress.address &&
                  addr.city === profileAddress.city &&
                  addr.zipCode === profileAddress.zipCode,
              );
              return exists ? prev : [profileAddress, ...prev];
            });
          }
        }
      } catch (error) {
        console.error("Error fetching profile (using local storage):", error);
        const saved = localStorage.getItem("customerInfo");
        setSavedCustomerInfo(saved ? JSON.parse(saved) : null);
      }
    };
    fetchProfile();
  }, []);

  // Save to localStorage when not authenticated
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }, [cart]);

  // Note: Orders are not saved to localStorage - they are only fetched from backend
  // This ensures users only see their own orders

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token && savedCustomerInfo) {
      localStorage.setItem("customerInfo", JSON.stringify(savedCustomerInfo));
    }
  }, [savedCustomerInfo]);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      localStorage.setItem("savedAddresses", JSON.stringify(savedAddresses));
    }
  }, [savedAddresses]);
  // Periodically refresh orders from database to get status updates
  useEffect(() => {
    const interval = setInterval(async () => {
      const token = localStorage.getItem("access_token");
      if (!token) {
        return; // Don't try to fetch if not authenticated
      }

      try {
        const ordersData = await ordersAPI.getOrders();
        setOrders(ordersData);
      } catch (error) {
        console.error("Error refreshing orders:", error);
        // If unauthorized, clear token and orders
        if (
          error.message?.includes("401") ||
          error.message?.includes("Unauthorized")
        ) {
          localStorage.removeItem("access_token");
          setOrders([]);
        }
      }
    }, 60000); // Refresh every minute

    return () => clearInterval(interval);
  }, []);

  // 1. Fetch Products on Mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Try fetching from backend
        const response = await fetch(
          "https://aistylist-fuoi.onrender.com/products/",
        );
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const data = await response.json();

        // 2. Transform Backend Data to Frontend Format
        const productMap = {};
        const ids = [];

        data.forEach((item) => {
          const id = String(item.id);
          ids.push(id);
          const otherInfo = item.other_info || {};

          productMap[id] = {
            id: id,
            name: item.name,
            priceDisplay: `₹${item.price.toFixed(2)}`,
            price: item.price,
            description: item.description,
            category: item.category,
            quantity: item.quantity,
            tags: item.tags || [],
            material: otherInfo.material,
            care: otherInfo.care,
            origin: otherInfo.origin,
            imageUrl:
              otherInfo.imageUrl ||
              `https://placehold.co/400x400/333/white?text=${encodeURIComponent(item.name)}`,
            aiReviewSummary:
              otherInfo.aiReviewSummary || "No AI summary available yet.",
            reviews: otherInfo.reviews || [],
          };
        });
        console.log(data, "All Products");
        setAllProducts(productMap);

        if (ids.length > 0) {
          // Always include Libas kurti (ID 25) in trending for Virtual Try-On demo
          const libasId = "25";
          const otherIds = ids.filter((id) => id !== libasId);
          const shuffled = [...otherIds].sort(() => 0.5 - Math.random());

          // If Libas exists, make it first in trending, otherwise use 4 random products
          if (ids.includes(libasId)) {
            setTrendingIds([libasId, ...shuffled.slice(0, 3)]);
          } else {
            setTrendingIds(shuffled.slice(0, 4));
          }
        }
      } catch (error) {
        console.error("Error loading products (Loading Dummy Data):", error);

        // --- FALLBACK DUMMY DATA ---
        // This ensures the app works even if the backend is down
        const dummyProducts = {
          1: {
            id: "1",
            name: "Classic White Tee",
            price: 1200,
            priceDisplay: "₹1200",
            description: "Soft cotton basic.",
            imageUrl: "https://placehold.co/400x400/333/white?text=Tee",
          },
          2: {
            id: "2",
            name: "Denim Jacket",
            price: 3500,
            priceDisplay: "₹3500",
            description: "Vintage wash.",
            imageUrl: "https://placehold.co/400x400/333/white?text=Denim",
          },
          3: {
            id: "3",
            name: "Running Shoes",
            price: 4500,
            priceDisplay: "₹4500",
            description: "High performance.",
            imageUrl: "https://placehold.co/400x400/333/white?text=Shoes",
          },
          4: {
            id: "4",
            name: "Leather Bag",
            price: 5500,
            priceDisplay: "₹5500",
            description: "Genuine leather.",
            imageUrl: "https://placehold.co/400x400/333/white?text=Bag",
          },
        };
        setAllProducts(dummyProducts);
        setTrendingIds(["1", "2", "3", "4"]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // This function handles navigation between pages
  const handleNavigate = (page, product = null) => {
    setPreviousPage(currentPage); // Store the page we are leaving
    setCurrentPage(page);
    if (product) {
      setSelectedProduct(product);
      // Also set for virtual try-on if navigating to that page
      // if (page === "virtualTryOn") {
      //   setSelectedProductForTryOn(product);
      // }
    }
  };

  // Add to cart handler
  const handleAddToCart = async (product) => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("Please log in to add items to cart");
      handleNavigate("home"); // Redirect to login
      return;
    }

    try {
      await cartAPI.addToCart(product.id, 1);
      setCart((prevCart) => [...prevCart, product]);
    } catch (error) {
      console.error("Error adding to cart:", error);

      // Check if error is due to authentication
      if (error.message && error.message.includes("401")) {
        alert("Your session has expired. Please log in again.");
        handleLogout();
      } else {
        alert("Failed to add item to cart. Please try again.");
      }
    }
  };

  // Buy now handler - directly go to checkout with this product
  const handleBuyNow = (product) => {
    // Create a temporary cart with just this product
    const buyNowCart = [product];
    // Store the original cart temporarily
    sessionStorage.setItem("originalCart", JSON.stringify(cart));
    sessionStorage.setItem("isBuyNow", "true");
    // Set cart to just this product
    setCart(buyNowCart);
    // Navigate to checkout
    handleNavigate("checkout");
  };

  // Remove from cart handler
  const handleRemoveFromCart = async (productId) => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        alert("Please log in to manage your cart");
        return;
      }

      const cartData = await cartAPI.getCart();
      const cartItem = cartData.find((item) => item.product_id === productId);
      if (cartItem) {
        await cartAPI.removeFromCart(cartItem.id);
      }
      setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
    } catch (error) {
      console.error("Error removing from cart:", error);
      alert("Failed to remove item from cart. Please try again.");
    }
  };

  // Update quantity handler
  const handleUpdateQuantity = async (productId, change) => {
    try {
      const token = localStorage.getItem("access_token");
      if (token) {
        const cartData = await cartAPI.getCart();
        const cartItem = cartData.find((item) => item.product_id === productId);

        if (cartItem) {
          const newQuantity = cartItem.quantity + change;
          if (newQuantity > 0) {
            await cartAPI.updateQuantity(cartItem.id, newQuantity);
          } else {
            await cartAPI.removeFromCart(cartItem.id);
          }
        }
      }

      // Update local state
      setCart((prevCart) => {
        if (change > 0) {
          const product = prevCart.find((item) => item.id === productId);
          if (product) {
            return [...prevCart, product];
          }
          return prevCart;
        } else {
          const index = prevCart.findIndex((item) => item.id === productId);
          if (index !== -1) {
            return prevCart.filter((_, i) => i !== index);
          }
          return prevCart;
        }
      });
    } catch (error) {
      console.error("Error updating quantity:", error);
      // Still update local state
      setCart((prevCart) => {
        if (change > 0) {
          const product = prevCart.find((item) => item.id === productId);
          if (product) {
            return [...prevCart, product];
          }
          return prevCart;
        } else {
          const index = prevCart.findIndex((item) => item.id === productId);
          if (index !== -1) {
            return prevCart.filter((_, i) => i !== index);
          }
          return prevCart;
        }
      });
    }
  };

  // Cart click handler
  const handleCartClick = () => {
    handleNavigate("cart");
  };

  // Orders click handler
  const handleOrdersClick = () => {
    handleNavigate("orders");
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("cart");
    localStorage.removeItem("orders");
    localStorage.removeItem("customerInfo");
    localStorage.removeItem("savedAddresses");
    localStorage.removeItem("chatHistory");
    localStorage.removeItem("chatMessages");
    // Clear cart state immediately
    setCart([]);
    setOrders([]);
    window.location.href = "/";
  };

  // Quick chat handler for home page prompts
  const handleQuickChat = (message) => {
    setQuickChatMessage(message);
  };

  // View specific order
  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    handleNavigate("orderTracking");
  };

  // Handle review navigation
  const handleReviewProduct = (product, order) => {
    setSelectedProductForReview(product);
    setSelectedOrderForReview(order);
    handleNavigate("review");
  };

  // Place order handler
  const handlePlaceOrder = async (orderData, totalAmount) => {
    try {
      // Check if this was a "Buy Now" order
      const isBuyNow = sessionStorage.getItem("isBuyNow") === "true";

      const token = localStorage.getItem("access_token");

      if (token) {
        // User is authenticated - use database
        // Prepare order items from cart
        const groupedCart = cart.reduce((acc, item) => {
          const existing = acc.find((i) => i.product_id === item.id);
          if (existing) {
            existing.quantity += 1;
          } else {
            acc.push({
              product_id: item.id,
              quantity: 1,
              price: item.price,
              name: item.name,
              imageUrl: item.imageUrl,
            });
          }
          return acc;
        }, []);

        // Create order via API
        const orderPayload = {
          fullName: orderData.fullName,
          email: orderData.email,
          phone: orderData.phone,
          address: orderData.address,
          city: orderData.city,
          zipCode: orderData.zipCode,
          paymentMethod: orderData.paymentMethod,
          items: groupedCart,
          total: totalAmount,
        };

        const newOrder = await ordersAPI.createOrder(orderPayload);

        // Check if address already exists in database before creating
        try {
          // Fetch latest addresses from database
          const dbAddresses = await addressesAPI.getAddresses();

          // Check if this address already exists in database
          const addressExistsInDb = dbAddresses.some(
            (addr) =>
              addr.address.toLowerCase().trim() ===
                orderData.address.toLowerCase().trim() &&
              addr.city.toLowerCase().trim() ===
                orderData.city.toLowerCase().trim() &&
              (addr.zipCode === orderData.zipCode ||
                addr.zip_code === orderData.zipCode),
          );

          if (!addressExistsInDb) {
            // Address doesn't exist in DB, create it
            const addressPayload = {
              label:
                dbAddresses.length === 0
                  ? "Home"
                  : `Address ${dbAddresses.length + 1}`,
              address: orderData.address,
              city: orderData.city,
              zipCode: orderData.zipCode,
            };
            const savedAddress =
              await addressesAPI.createAddress(addressPayload);
            setSavedAddresses((prev) => {
              // Also check local state to avoid duplicates
              const existsLocally = prev.some(
                (addr) =>
                  addr.address === savedAddress.address &&
                  addr.city === savedAddress.city &&
                  (addr.zipCode === savedAddress.zipCode ||
                    addr.zip_code === savedAddress.zip_code),
              );
              return existsLocally ? prev : [...prev, savedAddress];
            });
          } else {
            // Address exists in DB, just update local state if needed
            const existsLocally = savedAddresses.some(
              (addr) =>
                addr.address.toLowerCase().trim() ===
                  orderData.address.toLowerCase().trim() &&
                addr.city.toLowerCase().trim() ===
                  orderData.city.toLowerCase().trim() &&
                (addr.zipCode === orderData.zipCode ||
                  addr.zip_code === orderData.zipCode),
            );
            if (!existsLocally) {
              setSavedAddresses(dbAddresses);
            }
          }
        } catch (error) {
          console.error("Error handling address:", error);
          // Continue even if address save fails
        }

        // Update local states
        setOrders((prevOrders) => [newOrder, ...prevOrders]);
        setCart([]);

        // Show success modal
        setOrderSuccessModal({
          orderId: newOrder.orderId,
          total: totalAmount,
        });

        // Restore original cart if this was a Buy Now order
        if (isBuyNow) {
          const originalCart = sessionStorage.getItem("originalCart");
          if (originalCart) {
            setCart(JSON.parse(originalCart));
          }
          sessionStorage.removeItem("originalCart");
          sessionStorage.removeItem("isBuyNow");
        }
      } else {
        // User not authenticated - use localStorage
        const now = new Date();

        // Save customer info
        if (!savedCustomerInfo) {
          setSavedCustomerInfo({
            fullName: orderData.fullName,
            email: orderData.email,
            phone: orderData.phone,
          });
        }

        // Save address if it's new
        const addressExists = savedAddresses.some(
          (addr) =>
            addr.address === orderData.address &&
            addr.city === orderData.city &&
            addr.zipCode === orderData.zipCode,
        );
        if (!addressExists) {
          const newAddress = {
            id: Date.now(),
            address: orderData.address,
            city: orderData.city,
            zipCode: orderData.zipCode,
            label:
              savedAddresses.length === 0
                ? "Home"
                : `Address ${savedAddresses.length + 1}`,
          };
          setSavedAddresses((prev) => [...prev, newAddress]);
        }

        // Create new order object
        const newOrder = {
          orderId: `ORD${Date.now()}`,
          orderDate: now.toISOString(),
          processingDate: new Date(
            now.getTime() + 2 * 60 * 60 * 1000,
          ).toISOString(),
          transitDate: new Date(
            now.getTime() + 24 * 60 * 60 * 1000,
          ).toISOString(),
          deliveryDate: new Date(
            now.getTime() + 72 * 60 * 60 * 1000,
          ).toISOString(),
          deliveredDate: null,
          status: "Processing",
          total: totalAmount,
          items: cart.reduce((acc, item) => {
            const existing = acc.find((i) => i.id === item.id);
            if (existing) {
              existing.quantity += 1;
            } else {
              acc.push({ ...item, quantity: 1 });
            }
            return acc;
          }, []),
          customerInfo: orderData,
          paymentMethod: orderData.paymentMethod,
        };

        setOrders((prevOrders) => [newOrder, ...prevOrders]);

        // Restore original cart if this was a Buy Now order
        if (isBuyNow) {
          const originalCart = sessionStorage.getItem("originalCart");
          if (originalCart) {
            setCart(JSON.parse(originalCart));
          }
          sessionStorage.removeItem("originalCart");
          sessionStorage.removeItem("isBuyNow");
        } else {
          setCart([]);
        }

        setOrderSuccessModal({
          orderId: newOrder.orderId,
          total: totalAmount,
        });
      }

      // Navigate to orders page
      handleNavigate("orders");
    } catch (error) {
      console.error("Error placing order:", error);
      const errorMessage =
        error.message || "Failed to place order. Please try again.";
      alert(errorMessage);
    }
  };

  // Render the correct page based on the state
  const renderPage = () => {
    if (isLoading) {
      return (
        <div className="flex h-screen items-center justify-center bg-zinc-950 text-zinc-50">
          Loading products...
        </div>
      );
    }

    switch (currentPage) {
      case "home":
        return (
          <HomePageComponent
            onNavigate={handleNavigate}
            allProducts={allProducts}
            trendingIds={trendingIds}
            cartCount={cart.length}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            onQuickChat={handleQuickChat}
            Input={Input}
            Button={Button}
            ProductCard={ProductCard}
            AppHeader={AppHeader}
          />
        );
      case "chat":
        return (
          <ChatPageComponent
            onNavigate={handleNavigate}
            allProducts={allProducts}
            cartCount={cart.length}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            quickChatMessage={quickChatMessage}
            onClearQuickChat={() => setQuickChatMessage(null)}
            onAddToCart={handleAddToCart}
            BotIcon={BotIcon}
            SendIcon={SendIcon}
            ShoppingCartIcon={ShoppingCartIcon}
            Input={Input}
            Button={Button}
            ChatProductCard={ChatProductCard}
            AppHeader={AppHeader}
          />
        );
      case "cart":
        return (
          <CartPageComponent
            onNavigate={handleNavigate}
            cart={cart}
            onRemoveFromCart={handleRemoveFromCart}
            onUpdateQuantity={handleUpdateQuantity}
            cartCount={cart.length}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            Button={Button}
            Card={Card}
            CardHeader={CardHeader}
            CardTitle={CardTitle}
            CardContent={CardContent}
            ShoppingCartIcon={ShoppingCartIcon}
            TrashIcon={TrashIcon}
            AppHeader={AppHeader}
          />
        );
      case "checkout":
        return (
          <CheckoutPageComponent
            onNavigate={handleNavigate}
            cart={cart}
            cartCount={cart.length}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            onPlaceOrder={handlePlaceOrder}
            savedCustomerInfo={savedCustomerInfo}
            savedAddresses={savedAddresses}
            Button={Button}
            Card={Card}
            CardHeader={CardHeader}
            CardTitle={CardTitle}
            CardContent={CardContent}
            Input={Input}
            AppHeader={AppHeader}
          />
        );
      case "orders":
        return (
          <OrdersPageComponent
            onNavigate={handleNavigate}
            orders={orders}
            cartCount={cart.length}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            onViewOrder={handleViewOrder}
            onReviewProduct={handleReviewProduct}
            onRefreshOrders={refreshOrders}
            Button={Button}
            Card={Card}
            CardContent={CardContent}
            PackageIcon={PackageIcon}
            AppHeader={AppHeader}
          />
        );
      case "orderTracking":
        return (
          <OrderTrackingPageComponent
            onNavigate={handleNavigate}
            order={selectedOrder}
            cartCount={cart.length}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            Card={Card}
            CardHeader={CardHeader}
            CardTitle={CardTitle}
            CardDescription={CardDescription}
            CardContent={CardContent}
            AppHeader={AppHeader}
          />
        );
      case "review":
        return (
          <ReviewPageComponent
            onNavigate={handleNavigate}
            product={selectedProductForReview}
            order={selectedOrderForReview}
            cartCount={cart.length}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            Button={Button}
            Card={Card}
            CardHeader={CardHeader}
            CardTitle={CardTitle}
            CardContent={CardContent}
            Input={Input}
            AppHeader={AppHeader}
          />
        );
      case "profile":
        return (
          <CustomerProfilePage
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        );
      case "product":
        return (
          <ProductPageComponent
            product={selectedProduct}
            onNavigate={handleNavigate}
            backTarget={previousPage}
            cartCount={cart.length}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            Button={Button}
            Card={Card}
            CardHeader={CardHeader}
            CardTitle={CardTitle}
            CardContent={CardContent}
            ShoppingCartIcon={ShoppingCartIcon}
            StarRating={StarRating}
            AppHeader={AppHeader}
          />
        );
      case "virtualTryOn":
        return (
          <VirtualTryOnPage
            onBack={() => {
              setSelectedProductForTryOn(null);
              handleNavigate("home");
            }}
            Button={Button}
            preselectedProduct={selectedProductForTryOn}
          />
        );
      case "virtualTryOnDemo":
        return (
          <VirtualTryOnDemoPage
            onBack={() => handleNavigate("home")}
            Button={Button}
          />
        );
      default:
        return (
          <HomePageComponent
            onNavigate={handleNavigate}
            allProducts={allProducts}
            trendingIds={trendingIds}
            cartCount={cart.length}
            onCartClick={handleCartClick}
            onOrdersClick={handleOrdersClick}
            Input={Input}
            Button={Button}
            ProductCard={ProductCard}
            AppHeader={AppHeader}
          />
        );
    }
  };

  // Assumes a dark mode preference, you can change 'dark' to 'light'
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-blue-500/30">
      <style>{`
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translate(-50%, -20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes scale-up {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scale-up {
          animation: scale-up 0.3s ease-out;
        }
      `}</style>

      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      </div>

      {/* Order Success Modal */}
      {orderSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-scale-up">
            <div className="flex flex-col items-center text-center space-y-6">
              {/* Success Icon */}
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              {/* Title */}
              <div>
                <h2 className="text-2xl font-bold text-zinc-50 mb-2">
                  Order Placed Successfully!
                </h2>
                <p className="text-zinc-400">
                  Your order has been confirmed and is being processed.
                </p>
              </div>

              {/* Order Details */}
              <div className="w-full bg-zinc-800/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Order ID:</span>
                  <span className="text-zinc-50 font-mono font-semibold">
                    #{orderSuccessModal.orderId}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Total Amount:</span>
                  <span className="text-green-500 font-semibold">
                    ₹{orderSuccessModal.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Info Message */}
              <p className="text-sm text-zinc-400">
                You can track your order status from the Orders page.
              </p>

              {/* Action Button */}
              <Button
                onClick={() => setOrderSuccessModal(null)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors"
              >
                View Orders
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="relative z-10">{renderPage()}</div>
    </div>
  );
}
