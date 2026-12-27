import React, { useState, useEffect } from "react";
import { productsAPI } from "../api";

export const HomePage = ({
  onNavigate,
  allProducts,
  trendingIds,
  cartCount,
  onCartClick,
  onOrdersClick,
  onQuickChat,
  Input,
  Button,
  ProductCard,
  AppHeader,
}) => {
  const [quickChatInput, setQuickChatInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearchQuery, setActiveSearchQuery] = useState(""); // The query actually being searched
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [currentView, setCurrentView] = useState("home"); // 'home' or 'search'

  // Available categories
  const categories = [
    "Clothing",
    "Shoes",
    "Accessories",
    "Electronics",
    "Home & Garden",
    "Sports",
  ];

  // Manual search function - only runs when user clicks search or presses Enter
  const performSearch = async () => {
    // If no search query but has filters, allow search
    // If completely empty, show all products or go back to home
    if (
      searchQuery.trim() === "" &&
      !selectedCategory &&
      !priceRange.min &&
      !priceRange.max
    ) {
      // Show all products when search is empty
      setCurrentView("search");
      setActiveSearchQuery("All Products");
      setIsSearching(true);
      setIsLoading(true);

      try {
        // Fetch all products when no search criteria
        const results = await productsAPI.getAllProducts();
        console.log("All products:", results);

        const transformedResults = results.map((item) => {
          const otherInfo = item.other_info || {};
          return {
            id: String(item.id),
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

        setSearchResults(transformedResults);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching all products:", error);
        setSearchResults([]);
        setIsLoading(false);
      }
      return;
    }

    // Switch to search view and start loading
    setCurrentView("search");
    setActiveSearchQuery(searchQuery || "Filtered Products");
    setIsSearching(true);
    setIsLoading(true);

    try {
      console.log("Searching with:", {
        searchQuery,
        selectedCategory,
        priceRange,
      });
      const results = await productsAPI.searchProducts(
        searchQuery,
        selectedCategory || null,
        priceRange.min ? parseFloat(priceRange.min) : null,
        priceRange.max ? parseFloat(priceRange.max) : null,
      );

      console.log("Search results:", results);
      console.log("Search results length:", results.length);

      // Transform results to match the frontend format
      const transformedResults = results.map((item) => {
        const otherInfo = item.other_info || {};
        return {
          id: String(item.id),
          name: item.name,
          priceDisplay: `Rs.${item.price.toFixed(2)}`,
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

      console.log("Transformed results:", transformedResults);
      console.log("Transformed results length:", transformedResults.length);
      setSearchResults(transformedResults);
      setIsLoading(false);
    } catch (error) {
      console.error("Error searching products:", error);
      console.error("Error details:", error.message);
      alert(
        `Search Error: ${error.message}\n\nPlease make sure the backend server is running on https://aistylist-fuoi.onrender.com`,
      );
      setSearchResults([]);
      setIsLoading(false);
      // Keep isSearching true so we stay on search results page and show error
    }
  };

  // Trigger search when filters change (if already in search view)
  useEffect(() => {
    if (currentView === "search" && isSearching) {
      const debounce = setTimeout(() => {
        performSearch();
      }, 300);
      return () => clearTimeout(debounce);
    }
  }, [selectedCategory, priceRange.min, priceRange.max]);

  const handleQuickChatSubmit = () => {
    if (quickChatInput.trim()) {
      onQuickChat(quickChatInput.trim());
      onNavigate("chat");
    } else {
      onNavigate("chat");
    }
  };

  const handleQuickPrompt = (prompt) => {
    onQuickChat(prompt);
    onNavigate("chat");
  };

  const clearFilters = () => {
    setSearchQuery("");
    setActiveSearchQuery("");
    setSelectedCategory("");
    setPriceRange({ min: "", max: "" });
    setSearchResults([]);
    setIsSearching(false);
    setCurrentView("home");
  };

  const handleBackToHome = () => {
    setCurrentView("home");
  };

  const productsToDisplay =
    currentView === "search"
      ? searchResults
      : trendingIds.map((id) => allProducts[id]).filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      <AppHeader
        onNavigate={onNavigate}
        cartCount={cartCount}
        onCartClick={onCartClick}
        onOrdersClick={onOrdersClick}
        showSearch={true}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={performSearch}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        priceRange={priceRange}
        onPriceRangeChange={setPriceRange}
        onClearFilters={clearFilters}
        isSearching={currentView === "search"}
        categories={categories}
      />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        {currentView === "home" ? (
          <>
            {/* Chat Starter */}
            <div className="mb-8 rounded-xl border border-zinc-700 bg-gradient-to-br from-zinc-900/50 to-zinc-800/30 backdrop-blur-sm p-6 shadow-2xl hover:shadow-blue-500/10 transition-all duration-300">
              <Input
                placeholder="✨ Start talking to the AI stylist..."
                className="mb-4 text-lg bg-zinc-900/80 border-zinc-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 h-12 shadow-inner"
                value={quickChatInput}
                onChange={(e) => setQuickChatInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleQuickChatSubmit()}
                onFocus={() => {}}
              />
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleQuickPrompt("I need an outfit for next week")
                  }
                  className="hover:border-blue-500 hover:text-blue-400 hover:shadow-lg hover:shadow-blue-500/20"
                >
                  👔 Outfit for next week?
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleQuickPrompt("Show me casual wear options")
                  }
                  className="hover:border-purple-500 hover:text-purple-400 hover:shadow-lg hover:shadow-purple-500/20"
                >
                  👕 Casual wear
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleQuickPrompt("What's trending right now?")
                  }
                  className="hover:border-pink-500 hover:text-pink-400 hover:shadow-lg hover:shadow-pink-500/20"
                >
                  🔥 What's trending?
                </Button>
              </div>
            </div>

            {/* Virtual Try-On Section */}
            {/* <div className="mb-8 rounded-xl border border-zinc-700 bg-gradient-to-br from-zinc-900/50 to-zinc-800/30 backdrop-blur-sm p-6 shadow-2xl hover:shadow-purple-500/10 transition-all duration-300">
              <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center justify-center gap-2">
                <span className="text-2xl">👗</span> Virtual Try-On
              </h3>
              <p className="text-zinc-400 mb-4 text-sm text-center">Experience AI-powered virtual try-on with VITON-HD technology</p>
              <div className="flex justify-center">
                <Button
                  onClick={() => onNavigate("virtualTryOn")}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold px-8 py-3 rounded-lg shadow-lg hover:shadow-purple-500/50 transition-all duration-300 text-lg"
                >
                  👗 Upload & Try-On
                </Button>
              </div>
            </div> */}

            {/* Trending Section */}
            <div>
              <h2 className="mb-6 text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center gap-2">
                <span className="text-3xl">🔥</span> Trending
              </h2>
              {trendingIds.length === 0 ? (
                <div className="text-zinc-500 py-10 text-center">
                  {Object.keys(allProducts).length === 0
                    ? "No products available."
                    : "Loading products..."}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                  {productsToDisplay.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Search Results View */}
            <div className="mb-6">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackToHome}
                className="mb-4 hover:bg-zinc-800/70 hover:scale-105 transition-all"
              >
                ← Back to Home
              </Button>
            </div>

            <div>
              <h2 className="mb-6 text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent flex items-center gap-2">
                <span className="text-3xl">🔍</span> Search Results{" "}
                {!isLoading && `(${productsToDisplay.length})`}
              </h2>

              {isLoading ? (
                <div className="text-zinc-400 py-16 text-center">
                  <div className="relative inline-block">
                    <div className="animate-spin h-12 w-12 border-4 border-zinc-700 border-t-blue-500 rounded-full mb-4 shadow-lg shadow-blue-500/50"></div>
                    <div
                      className="absolute inset-0 h-12 w-12 border-4 border-transparent border-t-purple-500 rounded-full animate-spin"
                      style={{
                        animationDirection: "reverse",
                        animationDuration: "1s",
                      }}
                    ></div>
                  </div>
                  <div className="text-lg font-medium">
                    Searching products...
                  </div>
                </div>
              ) : productsToDisplay.length === 0 ? (
                <div className="text-zinc-400 py-16 text-center">
                  <div className="text-8xl mb-6 animate-bounce">🔍</div>
                  <div className="text-2xl font-bold mb-3 bg-gradient-to-r from-zinc-400 to-zinc-500 bg-clip-text text-transparent">
                    No products found
                  </div>
                  <div className="text-base opacity-70">
                    Try adjusting your search or filters
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                  {productsToDisplay.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
