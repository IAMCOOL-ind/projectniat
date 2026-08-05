import React from "react";
import { NavLink } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { useAuth } from "../../hooks/useAuth.js";
import {
  LayoutDashboard,
  FilePlus,
  Camera,
  History,
  CloudSun,
  TrendingUp,
  User,
  ShieldCheck,
  LogOut,
  X,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { user, logout } = useAuth();

  const navItems = [
    { to: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { to: "/advisory/new", label: t("nav.new_advisory"), icon: FilePlus },
    { to: "/advisory/diagnose", label: t("nav.photo_diagnose"), icon: Camera },
    { to: "/advisory/history", label: t("nav.history"), icon: History },
    { to: "/weather", label: t("nav.weather"), icon: CloudSun },
    { to: "/market-prices", label: t("nav.market"), icon: TrendingUp },
    { to: "/profile", label: t("nav.profile"), icon: User },
  ];

  if (user?.is_admin) {
    navItems.push({ to: "/admin/prices", label: t("nav.admin_prices"), icon: ShieldCheck });
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-64 glass-card border-r border-slate-800/80 p-4 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-between lg:hidden pb-3 border-b border-slate-800">
          <span className="font-bold text-sm text-agri-400">Navigation</span>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* App Branding */}
        <div className="hidden lg:flex items-center space-x-3 py-3 px-2 border-b border-slate-800/80 mb-4">
          <div className="p-2 bg-agri-600/30 rounded-xl border border-agri-500/40 text-agri-400 text-xl font-bold">
            🌾
          </div>
          <div>
            <h1 className="font-bold text-base text-slate-100 leading-none">AgriAdvisor</h1>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-agri-400">
              AI Agronomist
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1 overflow-y-auto py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? "bg-agri-600/20 text-agri-400 border border-agri-500/30 font-semibold shadow-inner"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50"
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Info & Logout Footer */}
        {user && (
          <div className="pt-4 border-t border-slate-800/80 space-y-3">
            <div className="flex items-center space-x-3 px-2">
              <div className="w-9 h-9 rounded-full bg-agri-700/40 border border-agri-500/40 flex items-center justify-center font-bold text-agri-300">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate">{user.full_name}</p>
                <p className="text-[10px] text-slate-400 truncate">
                  {user.is_admin ? "Krishi Officer / Admin" : "Farmer Profile"}
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-slate-900/90 hover:bg-red-950/40 hover:text-red-400 text-slate-400 text-xs font-semibold rounded-lg border border-slate-800 hover:border-red-800/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t("nav.logout")}</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
