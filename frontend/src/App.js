import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import LoginPage from "./LoginPage";
import RegisterPage from "./RegisterPage";
import CustomerHomePage from "./CustomerHomePage";
import LandingPage from "./LandingPage";
import CustomerDetailsPage from "./CustomerDetailsPage";
import CustomerProfilePage from "./CustomerProfilePage";
import { ChatPage } from "./ChatPage";
import RetailerPortal from "./RetailerPortal";
import RetailerDetailsPage from "./RetailerDetailsPage";
import RetailerProfilePage from "./RetailerProfilePage";

function App() {
  return (
    <div>
      {/* Route definitions */}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/CustomerHomePage" element={<CustomerHomePage />} />
        <Route path="/CustomerDetails" element={<CustomerDetailsPage />} />
        <Route path="/CustomerProfile" element={<CustomerProfilePage />} />
        <Route path="/ChatPage" element={<ChatPage />} />
        <Route path="/RetailerPortal" element={<RetailerPortal />} />
        <Route path="/RetailerDetails" element={<RetailerDetailsPage />} />
        <Route path="/RetailerProfile" element={<RetailerProfilePage />} />
      </Routes>
    </div>
  );
}

export default App;
