import React, { useState } from "react";
import { Sidebar } from "./Sidebar.js";
import { LanguageToggle } from "./LanguageToggle.js";
import { Menu, Sprout } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 glass-card border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-slate-400 hover:text-white rounded-lg lg:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center space-x-2 lg:hidden">
              <Sprout className="w-6 h-6 text-agri-400" />
              <span className="font-bold text-base text-slate-100">AgriAdvisor</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <LanguageToggle />

            {user && (
              <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-300 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                <span className="w-2 h-2 rounded-full bg-agri-400 animate-pulse"></span>
                <span className="font-medium truncate max-w-[120px]">{user.full_name}</span>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
