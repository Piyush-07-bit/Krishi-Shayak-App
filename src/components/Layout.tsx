import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Bot,
  CloudSun,
  GraduationCap,
  Home,
  IndianRupee,
  Landmark,
  LayoutDashboard,
  Leaf,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Sprout,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, lang, setLang, lowBandwidth, setLowBandwidth, logoutUser } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t(lang, 'navHome'), icon: Home },
    { to: '/dashboard', label: t(lang, 'navDashboard'), icon: LayoutDashboard },
    { to: '/chat', label: t(lang, 'navChat'), icon: Bot },
    { to: '/disease', label: t(lang, 'navDisease'), icon: Leaf },
    { to: '/weather', label: t(lang, 'navWeather'), icon: CloudSun },
    { to: '/market', label: t(lang, 'navMarket'), icon: IndianRupee },
    { to: '/schemes', label: t(lang, 'navSchemes'), icon: Landmark },
    { to: '/diary', label: t(lang, 'navDiary'), icon: BookOpen },
    { to: '/community', label: t(lang, 'navCommunity'), icon: MessageSquare },
    { to: '/learning-loop', label: t(lang, 'navLearning'), icon: GraduationCap },
    { to: '/settings', label: t(lang, 'navSettings'), icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f8f5] text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#0f3d5e] text-white shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/10"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow">
                <Sprout className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-bold text-lg leading-tight tracking-tight">
                  {t(lang, 'appName')}
                </div>
                <div className="text-[11px] text-emerald-200 hidden sm:block">
                  {t(lang, 'tagline')}
                </div>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {/* Low-bandwidth mode toggle */}
            <button
              type="button"
              onClick={() => setLowBandwidth(!lowBandwidth)}
              title={t(lang, 'lowBandwidth')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                lowBandwidth
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              {lowBandwidth ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
              <span className="hidden md:inline">{lowBandwidth ? '2G Mode ON' : '2G Mode'}</span>
            </button>

            {/* Language Switcher */}
            <div className="flex rounded-lg overflow-hidden border border-white/25 bg-white/10">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1.5 text-xs font-semibold ${
                  lang === 'en' ? 'bg-emerald-500 text-white' : 'text-white/80 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1.5 text-xs font-semibold ${
                  lang === 'hi' ? 'bg-emerald-500 text-white' : 'text-white/80 hover:text-white'
                }`}
              >
                हिंदी
              </button>
            </div>

            {user ? (
              <div className="flex items-center gap-2 pl-1">
                <Link
                  to="/settings"
                  className="hidden sm:flex flex-col items-end text-right leading-tight hover:opacity-90"
                >
                  <span className="text-xs font-semibold">{user.name}</span>
                  <span className="text-[11px] text-emerald-200">
                    {user.district} • {user.role === 'expert' ? 'Officer' : user.crops[0]}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logoutUser();
                    navigate('/login');
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">{t(lang, 'logout')}</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold shadow"
              >
                <LogIn className="w-4 h-4" />
                <span>{t(lang, 'login')}</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 py-5 pr-4 pl-4">
          <nav className="space-y-1 sticky top-20">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl p-4 overflow-y-auto">
              <div className="flex items-center justify-between pb-3 mb-3 border-b">
                <span className="font-bold text-emerald-800 flex items-center gap-2">
                  <Sprout className="w-5 h-5" />
                  {t(lang, 'appName')}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium ${
                          isActive
                            ? 'bg-emerald-700 text-white'
                            : 'text-slate-700 hover:bg-emerald-50'
                        }`
                      }
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Content */}
        <main className="flex-1 min-w-0 p-3 sm:p-6 pb-20 lg:pb-8">{children}</main>
      </div>

      {/* Bottom Mobile Quick Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex justify-around py-1.5 px-1">
        {[
          { to: '/dashboard', label: t(lang, 'navDashboard'), icon: LayoutDashboard },
          { to: '/chat', label: t(lang, 'navChat'), icon: Bot },
          { to: '/disease', label: t(lang, 'navDisease'), icon: Leaf },
          { to: '/weather', label: t(lang, 'navWeather'), icon: CloudSun },
          { to: '/market', label: t(lang, 'navMarket'), icon: IndianRupee },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium ${
                  isActive ? 'text-emerald-700' : 'text-slate-600'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
