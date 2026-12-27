const API_BASE_URL = "https://aistylist-fuoi.onrender.com/";

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem("access_token");
};

// Create headers with auth token
const getHeaders = () => {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Cart API
export const cartAPI = {
  getCart: async () => {
    const response = await fetch(`${API_BASE_URL}/cart/`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch cart");
    return response.json();
  },

  addToCart: async (productId, quantity = 1) => {
    const response = await fetch(`${API_BASE_URL}/cart/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ product_id: productId, quantity }),
    });
    if (!response.ok) throw new Error("Failed to add to cart");
    return response.json();
  },

  updateQuantity: async (cartItemId, quantity) => {
    const response = await fetch(
      `${API_BASE_URL}/cart/${cartItemId}?quantity=${quantity}`,
      {
        method: "PUT",
        headers: getHeaders(),
      },
    );
    if (!response.ok) throw new Error("Failed to update cart");
    return response.json();
  },

  removeFromCart: async (cartItemId) => {
    const response = await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to remove from cart");
    return response.json();
  },

  clearCart: async () => {
    const response = await fetch(`${API_BASE_URL}/cart/`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to clear cart");
    return response.json();
  },
};

// Orders API
export const ordersAPI = {
  getOrders: async () => {
    const response = await fetch(`${API_BASE_URL}/orders/`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch orders");
    return response.json();
  },

  createOrder: async (orderData) => {
    console.log("Creating order with data:", orderData);
    const response = await fetch(`${API_BASE_URL}/orders/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(orderData),
    });

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ detail: "Failed to create order" }));
      console.error("Order creation failed:", response.status, errorData);
      throw new Error(
        errorData.detail || `Failed to create order (${response.status})`,
      );
    }

    const result = await response.json();
    console.log("Order created successfully:", result);
    return result;
  },
};

// Addresses API
export const addressesAPI = {
  getAddresses: async () => {
    const response = await fetch(`${API_BASE_URL}/addresses/`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch addresses");
    return response.json();
  },

  createAddress: async (addressData) => {
    const response = await fetch(`${API_BASE_URL}/addresses/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(addressData),
    });
    if (!response.ok) throw new Error("Failed to create address");
    return response.json();
  },

  deleteAddress: async (addressId) => {
    const response = await fetch(`${API_BASE_URL}/addresses/${addressId}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to delete address");
    return response.json();
  },
};

// Customer Profile API
export const customerAPI = {
  getProfile: async () => {
    const response = await fetch(`${API_BASE_URL}/customer/profile`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch profile");
    return response.json();
  },

  updateProfile: async (profileData) => {
    const response = await fetch(`${API_BASE_URL}/customer/profile`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(profileData),
    });
    if (!response.ok) throw new Error("Failed to update profile");
    return response.json();
  },
};

// AI Agent API
export const agentAPI = {
  chat: async (query, chatHistory = [], userId = null, signal = null) => {
    const response = await fetch(`${API_BASE_URL}/agent/chat`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        query,
        chat_history: chatHistory,
        user_id: userId,
      }),
      signal: signal, // Add abort signal support
    });
    if (!response.ok) throw new Error("Failed to get chat response");
    return response.json();
  },

  getChatHistory: async (userId) => {
    const response = await fetch(
      `${API_BASE_URL}/agent/chat/history/${userId}`,
      {
        headers: getHeaders(),
      },
    );
    if (!response.ok) throw new Error("Failed to fetch chat history");
    return response.json();
  },

  getSessions: async (userId) => {
    const response = await fetch(`${API_BASE_URL}/agent/sessions/${userId}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch chat sessions");
    return response.json();
  },

  saveSession: async (userId, sessionId, title, messages) => {
    const response = await fetch(`${API_BASE_URL}/agent/sessions`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        user_id: userId,
        session_id: sessionId,
        title: title,
        messages: messages,
      }),
    });
    if (!response.ok) throw new Error("Failed to save chat session");
    return response.json();
  },

  deleteSession: async (sessionId) => {
    const response = await fetch(
      `${API_BASE_URL}/agent/sessions/${sessionId}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      },
    );
    if (!response.ok) throw new Error("Failed to delete chat session");
    return response.json();
  },
};

// Auth API
export const authAPI = {
  getUserIdFromToken: () => {
    const token = getAuthToken();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return parseInt(payload.sub);
    } catch (error) {
      console.error("Error decoding token:", error);
      return null;
    }
  },
};

// Products API
export const productsAPI = {
  searchProducts: async (
    query = "",
    category = null,
    minPrice = null,
    maxPrice = null,
  ) => {
    const params = new URLSearchParams();
    if (query) params.append("q", query);
    if (category) params.append("category", category);
    if (minPrice !== null) params.append("min_price", minPrice);
    if (maxPrice !== null) params.append("max_price", maxPrice);

    const url = `${API_BASE_URL}/products/search?${params.toString()}`;
    console.log("Search URL:", url);

    const response = await fetch(url, {
      headers: getHeaders(),
    });
    if (!response.ok) {
      const errorText = await response.text();
      console.error("Search failed:", response.status, errorText);
      throw new Error("Failed to search products");
    }
    return response.json();
  },

  getAllProducts: async () => {
    const response = await fetch(`${API_BASE_URL}/products/`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch products");
    return response.json();
  },

  getPriceHistory: async (productId) => {
    const response = await fetch(
      `${API_BASE_URL}/products/${productId}/price-history`,
      {
        headers: getHeaders(),
      },
    );
    if (!response.ok) throw new Error("Failed to fetch price history");
    return response.json();
  },

  quickEditProduct: async (productId, price, quantity) => {
    const response = await fetch(
      `${API_BASE_URL}/products/${productId}/quick-edit?price=${price}&quantity=${quantity}`,
      {
        method: "PATCH",
        headers: getHeaders(),
      },
    );
    if (!response.ok) throw new Error("Failed to update product");
    return response.json();
  },
};

// Reviews API
export const reviewsAPI = {
  createReview: async (productId, customerId, rating, reviewText) => {
    const response = await fetch(`${API_BASE_URL}/reviews/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        product_id: productId,
        customer_id: customerId,
        rating: rating,
        review_text: reviewText,
      }),
    });
    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ detail: "Failed to create review" }));
      throw new Error(errorData.detail || "Failed to create review");
    }
    return response.json();
  },

  getProductReviews: async (productId) => {
    const response = await fetch(
      `${API_BASE_URL}/reviews/product/${productId}`,
      {
        headers: getHeaders(),
      },
    );
    if (!response.ok) {
      if (response.status === 404) return []; // No reviews yet
      throw new Error("Failed to fetch reviews");
    }
    return response.json();
  },

  checkCustomerReview: async (productId, customerId) => {
    const response = await fetch(
      `${API_BASE_URL}/reviews/check/${productId}/${customerId}`,
      {
        headers: getHeaders(),
      },
    );
    if (!response.ok) {
      throw new Error("Failed to check review status");
    }
    return response.json();
  },

  getReviewSummary: async (productId) => {
    const response = await fetch(
      `${API_BASE_URL}/reviews/summary/${productId}`,
      {
        headers: getHeaders(),
      },
    );
    if (!response.ok) {
      throw new Error("Failed to generate AI review summary");
    }
    return response.json();
  },
};
