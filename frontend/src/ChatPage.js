import React, { useState, useEffect, useRef } from "react";
import { agentAPI, authAPI } from "./api";

// ChatPage component with all agent/chat functionality
export const ChatPage = ({
  onNavigate,
  allProducts,
  cartCount,
  onCartClick,
  onOrdersClick,
  quickChatMessage,
  onClearQuickChat,
  onAddToCart,
  BotIcon,
  SendIcon,
  ShoppingCartIcon,
  Input,
  Button,
  ChatProductCard,
  AppHeader,
}) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showAddedPopup, setShowAddedPopup] = useState(false);
  const chatContainerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const userId = authAPI.getUserIdFromToken();

  const handleAddToCartWithPopup = (product) => {
    onAddToCart(product);
    setShowAddedPopup(true);
    setTimeout(() => setShowAddedPopup(false), 2000);
  };

  // Helper function to extract product IDs from AI response
  const extractProductIds = (text) => {
    if (!text) return [];

    const productIds = [];

    // Method 1: Look for "Product IDs: 1, 2, 3" format (comma-separated list)
    const listMatch = text.match(/product\s*ids?[:\s]+([\d,\s]+)/i);
    if (listMatch && listMatch[1]) {
      const ids = listMatch[1]
        .split(",")
        .map((id) => id.trim())
        .filter((id) => id);
      productIds.push(...ids);
    }

    // Method 2: Look for "Product ID: 123" or "product_id: 123" patterns
    const idMatches = text.match(/product[\s_]?id[:\s]+(\d+)/gi);
    if (idMatches) {
      idMatches.forEach((match) => {
        const id = match.match(/\d+/);
        if (id && id[0] && !productIds.includes(id[0])) {
          productIds.push(id[0]);
        }
      });
    }

    // Method 3: Look for product references like "item 123" or "#123"
    const itemMatches = text.match(/(?:item|product)\s*#?(\d+)/gi);
    if (itemMatches) {
      itemMatches.forEach((match) => {
        const id = match.match(/\d+/);
        if (id && id[0] && !productIds.includes(id[0])) {
          productIds.push(id[0]);
        }
      });
    }

    // Remove duplicates and log for debugging
    const uniqueIds = [...new Set(productIds)];
    console.log("=== PRODUCT ID EXTRACTION DEBUG ===");
    console.log(
      "AI Response:",
      text.substring(
        text.indexOf("Product IDs:"),
        text.indexOf("Product IDs:") + 100,
      ),
    );
    console.log("Extracted Product IDs:", uniqueIds);
    console.log("Total products available:", Object.keys(allProducts).length);
    console.log("Sample available IDs:", Object.keys(allProducts));

    // Check which products will be found
    const foundProducts = uniqueIds.filter((id) => allProducts[id]);
    const missingProducts = uniqueIds.filter((id) => !allProducts[id]);
    console.log("Products that will display:", foundProducts);
    console.log("Products NOT found:", missingProducts);
    console.log("=================================");

    return uniqueIds;
  };

  // Helper function to render text with markdown formatting
  const renderMarkdownText = (text) => {
    if (!text) return null;

    // Remove the "Product IDs:" line from display
    const cleanText = text.replace(/Product IDs:[^\n]*/gi, "").trim();

    // Split text by markdown patterns and render accordingly
    const parts = [];
    let lastIndex = 0;

    // Match **bold** text
    const boldPattern = /\*\*([^*]+)\*\*/g;
    let match;

    while ((match = boldPattern.exec(cleanText)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        parts.push(cleanText.substring(lastIndex, match.index));
      }
      // Add the bold text
      parts.push(
        <strong key={match.index} className="font-semibold">
          {match[1]}
        </strong>,
      );
      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < cleanText.length) {
      parts.push(cleanText.substring(lastIndex));
    }

    return parts.length > 0 ? parts : cleanText;
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);

      // Add a message indicating generation was stopped
      const stoppedMessage = {
        id: Date.now() + 1,
        sender: "ai",
        text: "Response generation stopped.",
      };
      setMessages((prev) => [...prev, stoppedMessage]);
    }
  };

  const handleSend = async (messageText = null) => {
    const textToSend = messageText || inputValue.trim();
    if (textToSend === "" || isLoading) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: textToSend,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue("");
    setIsLoading(true);

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      // Prepare chat history for backend (only last 10 messages)
      const chatHistory = updatedMessages.slice(-10).map((msg) => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.text,
      }));

      // Call AI agent API with abort signal
      const response = await agentAPI.chat(
        userMessage.text,
        chatHistory.slice(0, -1), // Exclude the current message
        userId,
        abortControllerRef.current.signal,
      );

      // Extract product IDs from response if any
      const productIds = extractProductIds(response.response);

      const aiMessage = {
        id: Date.now() + 1,
        sender: "ai",
        text: response.response,
        recommendedProductIds: productIds.length > 0 ? productIds : undefined,
      };

      setMessages([...updatedMessages, aiMessage]);
    } catch (error) {
      // Don't show error if request was aborted
      if (error.name === "AbortError") {
        console.log("Request aborted by user");
        return;
      }

      console.error("Error sending message:", error);
      const errorMessage = {
        id: Date.now() + 1,
        sender: "ai",
        text: "Sorry, I'm having trouble connecting right now. Please try again later.",
      };
      setMessages([...updatedMessages, errorMessage]);
    } finally {
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  // Load chat messages from localStorage on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem("chatMessages");
    if (savedMessages) {
      try {
        const parsed = JSON.parse(savedMessages);
        setMessages(parsed);
      } catch (error) {
        console.error("Error loading chat messages:", error);
      }
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("chatMessages", JSON.stringify(messages));
    }
  }, [messages]);

  // Handle quick chat message from home page
  useEffect(() => {
    if (quickChatMessage && !isLoading) {
      const sendQuickMessage = async () => {
        await handleSend(quickChatMessage);
        onClearQuickChat();
      };
      sendQuickMessage();
    }
  }, [quickChatMessage]);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex h-screen flex-col bg-transparent">
      <AppHeader
        showBack={true}
        onNavigate={onNavigate}
        backTarget="home"
        cartCount={cartCount}
        onCartClick={onCartClick}
        onOrdersClick={onOrdersClick}
      />

      {/* Success Popup */}
      {showAddedPopup && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down px-4">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl shadow-2xl shadow-green-500/30 flex items-center gap-2 border border-green-400/30">
            <ShoppingCartIcon className="h-5 w-5" />
            <p className="font-semibold">Added to cart!</p>
          </div>
        </div>
      )}

      {/* Chat Log Area */}
      <div
        ref={chatContainerRef}
        className="flex-1 space-y-6 overflow-y-auto p-4 md:p-6"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-xl opacity-30 animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-blue-600 to-purple-600 p-4 rounded-2xl">
                <BotIcon className="h-12 w-12 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Chat with Your AI Stylist
            </h2>
            <p className="text-zinc-400 mb-8 max-w-md leading-relaxed">
              Ask me anything about fashion, get personalized outfit
              recommendations, or explore our product catalog!
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <button
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-zinc-800 to-zinc-900 hover:from-zinc-700 hover:to-zinc-800 border border-zinc-700 hover:border-blue-500/50 text-sm font-medium transition-all hover:scale-105 shadow-lg"
                onClick={() => {
                  setInputValue("I need an outfit for a job interview");
                  setTimeout(
                    () => handleSend("I need an outfit for a job interview"),
                    100,
                  );
                }}
              >
                💼 Job Interview Outfit
              </button>
              <button
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-zinc-800 to-zinc-900 hover:from-zinc-700 hover:to-zinc-800 border border-zinc-700 hover:border-blue-500/50 text-sm font-medium transition-all hover:scale-105 shadow-lg"
                onClick={() => {
                  setInputValue("Show me casual weekend wear");
                  setTimeout(
                    () => handleSend("Show me casual weekend wear"),
                    100,
                  );
                }}
              >
                👕 Casual Weekend Wear
              </button>
              <button
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-zinc-800 to-zinc-900 hover:from-zinc-700 hover:to-zinc-800 border border-zinc-700 hover:border-blue-500/50 text-sm font-medium transition-all hover:scale-105 shadow-lg"
                onClick={() => {
                  setInputValue("What's trending this season?");
                  setTimeout(
                    () => handleSend("What's trending this season?"),
                    100,
                  );
                }}
              >
                ✨ What's Trending?
              </button>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.sender === "user" ? (
                <div className="max-w-xs rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 p-4 text-white lg:max-w-md shadow-lg shadow-blue-500/20">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.text}
                  </p>
                </div>
              ) : (
                <div className="flex w-full flex-col items-start">
                  <div className="flex max-w-xs gap-3 lg:max-w-md">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg">
                      <BotIcon className="h-5 w-5 text-white" />
                    </div>
                    <div className="rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 p-4 text-zinc-50 border border-zinc-700 shadow-xl">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">
                        {renderMarkdownText(message.text)}
                      </p>
                    </div>
                  </div>

                  {message.recommendedProductIds &&
                    message.recommendedProductIds.length > 0 && (
                      <div className="mt-6 w-full max-w-3xl pl-0 md:pl-11">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-700 to-transparent"></div>
                          <p className="text-sm text-zinc-400 font-semibold">
                            🛍️ Recommended Products
                          </p>
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-700 to-transparent"></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                          {message.recommendedProductIds.map((id) => {
                            const product = allProducts[id];
                            if (!product) {
                              console.warn(
                                `Product with ID "${id}" not found in allProducts`,
                              );
                              return null;
                            }
                            console.log(
                              `Displaying product ID ${id}:`,
                              product.name,
                            );
                            return (
                              <ChatProductCard
                                key={id}
                                product={product}
                                onNavigate={onNavigate}
                                onAddToCart={handleAddToCartWithPopup}
                                className="overflow-hidden"
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </div>
          ))
        )}

        {/* Typing Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-xs lg:max-w-md">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg">
                <BotIcon className="h-5 w-5 text-white" />
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 p-4 border border-zinc-700 shadow-xl">
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chat Input Area */}
      <div className="sticky bottom-0 border-t border-zinc-800 bg-gradient-to-br from-zinc-950/95 to-zinc-900/95 backdrop-blur-xl p-4 shadow-2xl">
        <div className="relative flex items-center gap-3 max-w-4xl mx-auto">
          <div className="flex-1 relative">
            <Input
              placeholder={
                isLoading
                  ? "AI is typing..."
                  : "Ask me anything about fashion..."
              }
              className="pr-4 bg-zinc-900/50 border-zinc-700 focus:border-blue-500/50 rounded-xl h-12 backdrop-blur-sm"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !isLoading) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={isLoading}
              autoFocus
            />
          </div>
          <button
            className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
              isLoading
                ? "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 shadow-lg shadow-red-500/30 hover:scale-105"
                : inputValue.trim()
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-500/30 hover:scale-105"
                  : "bg-zinc-800 cursor-not-allowed"
            }`}
            onClick={() => (isLoading ? handleStopGeneration() : handleSend())}
            disabled={!isLoading && !inputValue.trim()}
            title={isLoading ? "Stop generation" : "Send message (Enter)"}
          >
            {isLoading ? (
              <svg
                className="h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <rect
                  x="6"
                  y="6"
                  width="12"
                  height="12"
                  rx="1"
                  strokeWidth="2"
                />
              </svg>
            ) : (
              <SendIcon
                className={`h-5 w-5 ${
                  inputValue.trim() ? "text-white" : "text-zinc-600"
                }`}
              />
            )}
          </button>
        </div>
        {!isLoading && messages.length > 0 && (
          <p className="text-xs text-zinc-500 mt-3 text-center font-medium">
            Press{" "}
            <kbd className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 rounded text-zinc-400">
              Enter
            </kbd>{" "}
            to send • AI-powered fashion assistant
          </p>
        )}
      </div>
    </div>
  );
};
