import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, User } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen w-full bg-zinc-950 flex flex-col items-center justify-center overflow-hidden font-sans selection:bg-purple-500/30">
      
      {/* --- Background Effects --- */}
      
      {/* 1. Subtle Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      
      {/* 2. Ambient Color Blobs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>

      {/* --- Main Content Card --- */}
      <div className="relative z-10 w-full max-w-4xl px-4">
        <div className="backdrop-blur-lg bg-zinc-900/50 border border-zinc-800/50 rounded-3xl p-8 md:p-12 shadow-2xl text-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800/80 border border-zinc-700 mb-8 animate-fade-in-up">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-medium text-zinc-300 tracking-wide uppercase">
              Next Gen Personal Styling
            </span>
          </div>

          {/* Logo & Title */}
          <div className="mb-6 space-y-4">
                  <div className="flex justify-center mb-4">
                    <img 
                    src="/Brand Logo.png" 
                    alt="Logo" 
                    className="w-20 h-20 object-contain drop-shadow-md"
                    />
                  </div>

                  <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-2">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400">
                    AI Stylist
                    </span>
                  </h1>
                  <p className="text-lg md:text-2xl text-zinc-400 font-light max-w-xl mx-auto leading-relaxed">
                    Curating your perfect wardrobe with the power of artificial intelligence. <br className="hidden md:block"/>
                    <span className="text-zinc-200 font-medium">Shop without the hustle.</span>
                  </p>
                  </div>

                  {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link
              to="/login"
              className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-xl bg-purple-600 px-8 font-medium text-white transition-all duration-300 hover:bg-purple-700 hover:scale-105 hover:shadow-[0_0_20px_-5px_rgba(147,51,234,0.5)] focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-zinc-900 w-full sm:w-auto"
            >
              <span className="mr-2">Login to Account</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:animate-shine" />
            </Link>

            <Link
              to="/register"
              className="group inline-flex h-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800/50 px-8 font-medium text-zinc-300 transition-all duration-300 hover:bg-zinc-800 hover:text-white hover:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-600 focus:ring-offset-2 focus:ring-offset-zinc-900 w-full sm:w-auto"
            >
              <User className="w-4 h-4 mr-2 opacity-70" />
              <span>Create Account</span>
            </Link>
          </div>

          {/* Footer / Trust signal */}
          <div className="mt-12 pt-8 border-t border-zinc-800/50 flex flex-col md:flex-row items-center justify-center gap-4 text-zinc-500 text-sm">
            <p>Trusted by fashion enthusiasts worldwide</p>
          </div>

        </div>
      </div>
    </div>
  );
}