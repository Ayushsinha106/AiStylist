import React, { useState, useMemo, useRef, useEffect } from "react";
import { reviewsAPI, productsAPI } from "../api";

export const ProductPage = ({ product, onNavigate, backTarget, cartCount, onAddToCart, onBuyNow, onCartClick, onOrdersClick, Button, Card, CardHeader, CardTitle, CardContent, ShoppingCartIcon, StarRating, AppHeader }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [showPriceHistory, setShowPriceHistory] = useState(false);
  const [priceHistoryPeriod, setPriceHistoryPeriod] = useState('3month');
  const [reviews, setReviews] = useState([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [aiSummary, setAiSummary] = useState(null);
  const [isLoadingAiSummary, setIsLoadingAiSummary] = useState(false);
  const [realPriceHistory, setRealPriceHistory] = useState([]);
  const [isLoadingPriceHistory, setIsLoadingPriceHistory] = useState(false);
  const priceHistoryRef = useRef(null);

  // Fetch reviews when product changes
  useEffect(() => {
    const fetchReviews = async () => {
      if (!product?.id) return;
      
      setIsLoadingReviews(true);
      try {
        const productReviews = await reviewsAPI.getProductReviews(product.id);
        setReviews(productReviews);
      } catch (error) {
        console.error('Error fetching reviews:', error);
        setReviews([]);
      } finally {
        setIsLoadingReviews(false);
      }
    };

    fetchReviews();
  }, [product?.id]);

  // Fetch price history when product changes
  useEffect(() => {
    const fetchPriceHistory = async () => {
      if (!product?.id) return;
      
      setIsLoadingPriceHistory(true);
      try {
        const data = await productsAPI.getPriceHistory(product.id);
        setRealPriceHistory(data);
      } catch (error) {
        console.error('Error fetching price history:', error);
      } finally {
        setIsLoadingPriceHistory(false);
      }
    };

    fetchPriceHistory();
  }, [product?.id]);

  // Function to generate AI summary
  const handleGenerateAiSummary = async () => {
    if (!product?.id) return;
    
    setIsLoadingAiSummary(true);
    try {
      const response = await reviewsAPI.getReviewSummary(product.id);
      setAiSummary(response.summary);
    } catch (error) {
      console.error('Error generating AI summary:', error);
      setAiSummary('Failed to generate AI summary. Please try again.');
    } finally {
      setIsLoadingAiSummary(false);
    }
  };

  // Generate or use price history from product data
  const fullPriceHistory = useMemo(() => {
    // Use real price history from backend if available
    if (realPriceHistory && realPriceHistory.length > 0) {
      return realPriceHistory.map(ph => ({
        date: ph.changed_at.split('T')[0],
        price: ph.price
      }));
    }

    // Check if product has price history in other_info
    if (product?.other_info?.priceHistory) {
      return product.other_info.priceHistory;
    }
    
    // Generate mock price history for demonstration (all time - 12 months)
    const currentPrice = product?.price || 0;
    const history = [];
    const now = new Date();
    
    // Generate 12 months of price history
    for (let i = 12; i >= 0; i--) {
      const date = new Date(now);
      date.setMonth(date.getMonth() - i);
      
      // Add some variation to the price
      const variance = i === 0 ? 0 : (Math.random() - 0.5) * (currentPrice * 0.3);
      const price = i === 0 ? currentPrice : currentPrice + variance;
      
      history.push({
        date: date.toISOString().split('T')[0],
        price: Math.max(0, price)
      });
    }
    
    return history;
  }, [product, realPriceHistory]);

  // Filter price history based on selected period
  const priceHistory = useMemo(() => {
    if (!fullPriceHistory) return [];
    
    const now = new Date();
    let cutoffDate;
    
    switch (priceHistoryPeriod) {
      case '3month':
        cutoffDate = new Date(now);
        cutoffDate.setMonth(cutoffDate.getMonth() - 3);
        break;
      case 'all':
      default:
        return fullPriceHistory;
    }
    
    return fullPriceHistory.filter(item => new Date(item.date) >= cutoffDate);
  }, [fullPriceHistory, priceHistoryPeriod]);

  // Calculate price statistics
  const priceStats = useMemo(() => {
    if (!priceHistory || priceHistory.length === 0) return null;
    
    const prices = priceHistory.map(h => h.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const avgPrice = prices.reduce((sum, p) => sum + p, 0) / prices.length;
    const currentPrice = prices[prices.length - 1];
    const oldestPrice = prices[0];
    const priceChange = currentPrice - oldestPrice;
    const priceChangePercent = (priceChange / oldestPrice) * 100;
    
    return {
      minPrice,
      maxPrice,
      avgPrice,
      currentPrice,
      priceChange,
      priceChangePercent,
      isIncreasing: priceChange > 0,
      isDecreasing: priceChange < 0
    };
  }, [priceHistory]);

  if (!product) {
    return (
      <div className="flex h-screen flex-col">
        <AppHeader showBack={true} onNavigate={onNavigate} backTarget="home" cartCount={cartCount} onCartClick={onCartClick} onOrdersClick={onOrdersClick} />
        <main className="flex-1 p-4 md:p-6">
          <p>Product not found. Please go back.</p>
        </main>
      </div>
    );
  }

  const handleAddToCart = () => {
    onAddToCart(product);
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  };

  const handleBuyNow = () => {
    onBuyNow(product);
  };

  return (
    <div className="flex h-screen flex-col">
      <AppHeader
        showBack={true}
        onNavigate={onNavigate}
        backTarget={backTarget}
        cartCount={cartCount}
        onCartClick={onCartClick}
        onOrdersClick={onOrdersClick}
      />
      
      {/* Success Popup */}
      {showPopup && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down px-4">
          <div className="bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg">
            <p className="font-medium">Added to cart!</p>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-transparent">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 md:grid-cols-2 items-start">
            {/* Product Image */}
            <div className="sticky top-4">
              <div className="relative group overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 p-1 shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-auto w-full rounded-xl object-cover relative z-10 transform group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.target.src =
                      "https://placehold.co/600x600/ccc/black?text=Image+Error";
                  }}
                />
              </div>
            </div>

            {/* Product Details */}
            <div className="flex flex-col space-y-6">
              {/* Product Title */}
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                  {product.name}
                </h1>
              </div>

              {/* Price Section */}
              <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 backdrop-blur-sm border border-blue-500/30 rounded-xl p-4 shadow-lg">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="text-xs text-zinc-400 mb-1">Price</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                      {product.priceDisplay}
                    </p>
                  </div>
                  {priceStats && realPriceHistory && realPriceHistory.length > 1 ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setShowPriceHistory(!showPriceHistory);
                          if (!showPriceHistory) {
                            setTimeout(() => {
                              priceHistoryRef.current?.scrollIntoView({ 
                                behavior: 'smooth', 
                                block: 'start' 
                              });
                            }, 100);
                          }
                        }}
                        className="text-xs text-zinc-400 hover:text-blue-400 transition-all flex items-center gap-1 px-3 py-2 rounded-lg bg-zinc-900/50 hover:bg-zinc-800/50 border border-zinc-700 hover:border-blue-500/50"
                      >
                        📊 History
                        {priceStats.isIncreasing && (
                          <span className="text-red-400 font-semibold">↑ +{priceStats.priceChangePercent.toFixed(1)}%</span>
                        )}
                        {priceStats.isDecreasing && (
                          <span className="text-green-400 font-semibold">↓ {priceStats.priceChangePercent.toFixed(1)}%</span>
                        )}
                      </button>
                    </div>
                  ) : (
                    (!realPriceHistory || realPriceHistory.length <= 1) && (
                      <div className="text-xs text-zinc-500 italic flex items-center gap-1">
                        🔴 New product - Price history not available yet
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-xl p-4">
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {product.description || "No description available."}
                </p>
              </div>

              {/* Category and Stock */}
              <div className="flex flex-wrap gap-3">
                {product.category && (
                  <div className="flex items-center gap-2 border border-zinc-700 px-4 py-2 rounded-lg bg-gradient-to-r from-zinc-900 to-zinc-800 shadow-md">
                    <span className="text-xs text-zinc-500">Category:</span>
                    <span className="text-sm font-semibold text-white">{product.category}</span>
                  </div>
                )}
                {product.quantity !== undefined && (
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow-md ${
                    product.quantity > 10 
                      ? 'bg-gradient-to-r from-green-900/30 to-green-800/30 border border-green-500/50' 
                      : product.quantity > 0
                      ? 'bg-gradient-to-r from-yellow-900/30 to-yellow-800/30 border border-yellow-500/50'
                      : 'bg-gradient-to-r from-red-900/30 to-red-800/30 border border-red-500/50'
                  }`}>
                    <span className="text-xs text-zinc-400">Stock:</span>
                    <span className={`text-sm font-bold ${
                      product.quantity > 10 ? 'text-green-400' : product.quantity > 0 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {product.quantity > 0 ? `${product.quantity} available` : 'Out of Stock'}
                    </span>
                  </div>
                )}
              </div>

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 text-xs font-medium rounded-full bg-gradient-to-r from-blue-900/40 to-purple-900/40 text-blue-300 border border-blue-700/50 shadow-md hover:shadow-blue-500/20 transition-all hover:scale-105"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Specs */}
              {(product.material || product.care || product.origin) && (
                <div className="bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 backdrop-blur-sm border border-zinc-700 rounded-xl p-5 shadow-lg">
                  <h3 className="text-sm font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Product Specifications</h3>
                  <div className="grid gap-3 text-sm">
                    {product.material && (
                      <div className="flex justify-between items-center py-2 border-b border-zinc-800">
                        <span className="text-zinc-400">Material</span>
                        <span className="text-white font-medium">{product.material}</span>
                      </div>
                    )}
                    {product.care && (
                      <div className="flex justify-between items-center py-2 border-b border-zinc-800">
                        <span className="text-zinc-400">Care Instructions</span>
                        <span className="text-white font-medium">{product.care}</span>
                      </div>
                    )}
                    {product.origin && (
                      <div className="flex justify-between items-center py-2">
                        <span className="text-zinc-400">Origin</span>
                        <span className="text-white font-medium">{product.origin}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 pt-2">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-zinc-800 to-zinc-900 hover:from-zinc-700 hover:to-zinc-800 border-2 border-zinc-700 hover:border-blue-500/50 text-white font-semibold transition-all duration-300 shadow-lg hover:shadow-blue-500/20 hover:scale-105"
                >
                  <ShoppingCartIcon className="h-5 w-5" />
                  Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-purple-500/40 hover:scale-105"
                >
                  Buy Now
                </button>
              </div>

              {/* Remarks Section from wireframe - MODIFIED */}
              <div className="pt-6">
                <h2 className="mb-4 text-xl font-semibold">
                  What People Are Saying
                </h2>

                {/* AI Summary Section */}
                <Card className="mb-6 bg-zinc-800">
                  <CardHeader className="p-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base text-blue-400">
                        AI Summary
                      </CardTitle>
                      {!aiSummary && !isLoadingAiSummary && (
                        <button
                          onClick={handleGenerateAiSummary}
                          className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:from-blue-500 hover:to-purple-500 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          Ask AI for Summary
                        </button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    {isLoadingAiSummary ? (
                      <div className="flex flex-col items-center justify-center py-8 space-y-4">
                        <div className="relative w-16 h-16">
                          <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-pulse"></div>
                          <div className="absolute inset-0 border-4 border-t-blue-600 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                        </div>
                        <p className="text-sm text-blue-400 animate-pulse">Generating AI summary...</p>
                      </div>
                    ) : aiSummary ? (
                      <div className="space-y-2">
                        <div 
                          className="text-sm text-zinc-300 leading-relaxed prose prose-invert max-w-none"
                          dangerouslySetInnerHTML={{
                            __html: aiSummary
                              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                              .replace(/\n\n/g, '</p><p class="mt-2">')
                              .replace(/^(.+)$/gm, '<p>$1</p>')
                              .replace(/<p><\/p>/g, '')
                          }}
                        />
                        <button
                          onClick={handleGenerateAiSummary}
                          className="text-xs text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          Regenerate
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm text-zinc-500 italic">
                        No AI summary generated yet. Click the button above to generate one.
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Individual Reviews Section */}
                <h3 className="mb-4 text-lg font-semibold">
                  Individual Reviews
                </h3>
                <div className="space-y-4">
                  {isLoadingReviews ? (
                    <p className="text-sm text-zinc-400">Loading reviews...</p>
                  ) : reviews && reviews.length > 0 ? (
                    reviews.map((review) => (
                      <Card
                        key={review.id}
                        className="bg-zinc-800/50"
                      >
                        <CardHeader className="p-4">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">
                              Customer {review.customer_id}
                            </CardTitle>
                            <StarRating rating={review.rating} />
                          </div>
                          <p className="text-xs text-zinc-500 mt-1">
                            {new Date(review.created_at).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              timeZone: 'Asia/Kolkata'
                            })}
                          </p>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                          <p className="text-sm text-zinc-300">{review.review_text}</p>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <p className="text-sm text-zinc-400">
                      No reviews yet for this product. Be the first to review!
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Price History Section - Full Width */}
          {showPriceHistory && priceHistory && priceHistory.length > 0 && (
            <Card ref={priceHistoryRef} className="mt-8 bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700 shadow-xl">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl flex items-center gap-2">
                    📈 Price History
                  </CardTitle>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPriceHistoryPeriod('3month')}
                      className={`px-3 py-1 text-sm rounded-lg transition-all ${
                        priceHistoryPeriod === '3month'
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                      }`}
                    >
                      3 Months
                    </button>
                    <button
                      onClick={() => setPriceHistoryPeriod('all')}
                      className={`px-3 py-1 text-sm rounded-lg transition-all ${
                        priceHistoryPeriod === 'all'
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                      }`}
                    >
                      All Time
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Price Statistics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-green-900/30 to-green-950/30 border border-green-700/50 rounded-xl p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">📉</span>
                      <div className="text-xs uppercase tracking-wider text-green-500/70 font-semibold">Lowest</div>
                    </div>
                    <div className="text-2xl font-bold text-green-400">₹{priceStats.minPrice.toFixed(2)}</div>
                    <div className="text-xs text-green-500/50 mt-1">Best deal</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-900/30 to-blue-950/30 border border-blue-700/50 rounded-xl p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">📊</span>
                      <div className="text-xs uppercase tracking-wider text-blue-500/70 font-semibold">Average</div>
                    </div>
                    <div className="text-2xl font-bold text-blue-400">₹{priceStats.avgPrice.toFixed(2)}</div>
                    <div className="text-xs text-blue-500/50 mt-1">Mean price</div>
                  </div>
                  <div className="bg-gradient-to-br from-red-900/30 to-red-950/30 border border-red-700/50 rounded-xl p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">📈</span>
                      <div className="text-xs uppercase tracking-wider text-red-500/70 font-semibold">Highest</div>
                    </div>
                    <div className="text-2xl font-bold text-red-400">₹{priceStats.maxPrice.toFixed(2)}</div>
                    <div className="text-xs text-red-500/50 mt-1">Peak price</div>
                  </div>
                </div>

                {/* Enhanced Chart */}
                <div className="relative bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 rounded-xl p-6 border border-zinc-800 shadow-2xl">
                  <div className="relative h-64">
                    {/* Y-axis labels - More granular */}
                    <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-zinc-400 pr-3 font-mono">
                      {[0, 1, 2, 3, 4, 5].map((i) => {
                        const value = priceStats.maxPrice - (i * (priceStats.maxPrice - priceStats.minPrice) / 5);
                        return (
                          <div key={i} className="flex items-center">
                            <span className="bg-zinc-900/80 px-2 py-0.5 rounded border border-zinc-700">
                              ₹{value.toFixed(0)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Chart area */}
                    <div className="ml-20 mr-4 h-full relative">
                      {/* Grid lines - Horizontal */}
                      <div className="absolute inset-0 flex flex-col justify-between">
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                          <div key={i} className="h-px bg-gradient-to-r from-transparent via-zinc-700/50 to-transparent"></div>
                        ))}
                      </div>
                      
                      {/* Vertical grid lines */}
                      <div className="absolute inset-0 flex justify-between">
                        {priceHistory.map((_, idx) => (
                          <div key={idx} className="w-px bg-gradient-to-b from-transparent via-zinc-800/30 to-transparent"></div>
                        ))}
                      </div>
                      
                      {/* Price chart with gradient fill */}
                      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="priceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.1" />
                          </linearGradient>
                          <filter id="glow">
                            <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
                            <feMerge>
                              <feMergeNode in="coloredBlur"/>
                              <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                          </filter>
                        </defs>
                        
                        {/* Area fill */}
                        <path
                          d={`M 0,100 L 0,${100 - ((priceHistory[0].price - priceStats.minPrice) / (priceStats.maxPrice - priceStats.minPrice)) * 100} ${priceHistory.map((item, idx) => {
                            const x = (idx / (priceHistory.length - 1)) * 100;
                            const y = 100 - ((item.price - priceStats.minPrice) / (priceStats.maxPrice - priceStats.minPrice)) * 100;
                            return `L ${x},${y}`;
                          }).join(' ')} L 100,100 Z`}
                          fill="url(#priceGradient)"
                          opacity="0.6"
                        />
                        
                        {/* Straight price line with glow */}
                        <polyline
                          points={priceHistory.map((item, idx) => {
                            const x = (idx / (priceHistory.length - 1)) * 100;
                            const y = 100 - ((item.price - priceStats.minPrice) / (priceStats.maxPrice - priceStats.minPrice)) * 100;
                            return `${x},${y}`;
                          }).join(' ')}
                          fill="none"
                          stroke="rgb(59, 130, 246)"
                          strokeWidth="0.8"
                          filter="url(#glow)"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                      
                      {/* Data points overlay - separate SVG for proper sizing */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {priceHistory.map((item, idx) => {
                          const x = (idx / (priceHistory.length - 1)) * 100;
                          const y = 100 - ((item.price - priceStats.minPrice) / (priceStats.maxPrice - priceStats.minPrice)) * 100;
                          return (
                            <g key={idx} className="pointer-events-auto">
                              <circle
                                cx={`${x}%`}
                                cy={`${y}%`}
                                r="6"
                                fill="rgb(59, 130, 246)"
                                stroke="white"
                                strokeWidth="2"
                                className="cursor-pointer hover:r-8 transition-all"
                                style={{ filter: 'drop-shadow(0 0 4px rgba(59, 130, 246, 0.6))' }}
                              >
                                <title>₹{item.price.toFixed(2)} on {new Date(item.date).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}</title>
                              </circle>
                              <circle
                                cx={`${x}%`}
                                cy={`${y}%`}
                                r="2"
                                fill="white"
                                className="pointer-events-none"
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>
                  
                  {/* X-axis date labels */}
                  <div className="flex justify-between mt-4 px-20 text-xs font-mono">
                    {priceHistory.map((item, idx) => {
                      if (idx === 0 || idx === Math.floor(priceHistory.length / 2) || idx === priceHistory.length - 1) {
                        return (
                          <div key={idx} className="text-zinc-500 bg-zinc-900/80 px-2 py-1 rounded border border-zinc-800">
                            {new Date(item.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: idx === priceHistory.length - 1 ? 'numeric' : undefined, timeZone: 'Asia/Kolkata' })}
                          </div>
                        );
                      }
                      return null;
                    }).filter(Boolean)}
                  </div>
                </div>

              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};
