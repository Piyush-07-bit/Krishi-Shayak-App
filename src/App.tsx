import React, { Suspense, lazy, useState } from 'react';
import {
  Sprout,
  MessageCircle,
  Camera,
  CloudSun,
  Store,
  BookOpen,
  Users,
  User,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './components/AuthScreen';

// Load only the active module at a time (Section 5.4.3 Optimization Measures)
const ChatbotModule = lazy(() =>
  import('./components/ChatbotModule').then((m) => ({ default: m.ChatbotModule }))
);
const DiseaseModule = lazy(() =>
  import('./components/DiseaseModule').then((m) => ({ default: m.DiseaseModule }))
);
const WeatherModule = lazy(() =>
  import('./components/WeatherModule').then((m) => ({ default: m.WeatherModule }))
);
const MarketSchemesModule = lazy(() =>
  import('./components/MarketSchemesModule').then((m) => ({ default: m.MarketSchemesModule }))
);
const DiaryQueriesModule = lazy(() =>
  import('./components/DiaryQueriesModule').then((m) => ({ default: m.DiaryQueriesModule }))
);
const CommunityModule = lazy(() =>
  import('./components/CommunityModule').then((m) => ({ default: m.CommunityModule }))
);
const ProfileModule = lazy(() =>
  import('./components/ProfileModule').then((m) => ({ default: m.ProfileModule }))
);

type NavTab = 'home' | 'disease' | 'weather' | 'market' | 'diary' | 'community' | 'profile';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Ask AI', icon: MessageCircle },
  { id: 'disease', label: 'Disease', icon: Camera },
  { id: 'weather', label: 'Weather', icon: CloudSun },
  { id: 'market', label: 'Market & Schemes', icon: Store },
  { id: 'diary', label: 'Diary', icon: BookOpen },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'profile', label: 'Profile', icon: User },
];

function MainShell() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 text-stone-600 text-sm">
        Loading Krishi Sahayak...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-white border-r border-stone-200 p-4 justify-between shrink-0">
        <div>
          <div className="flex items-center gap-2.5 px-2 pb-5 border-b border-stone-200">
            <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-stone-900 leading-tight">Krishi Sahayak</h1>
              <p className="text-[11px] text-stone-500">Farmer Advisory</p>
            </div>
          </div>

          <nav className="mt-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? 'bg-brand-700 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 rounded-xl bg-brand-50 border border-brand-100 text-xs">
          <p className="font-semibold text-brand-900">{user.name}</p>
          <p className="text-brand-800 mt-0.5">
            {user.mainCrop} • {user.location}
          </p>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-white border-b border-stone-200 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-700 text-white flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-stone-900">Krishi Sahayak</h1>
            <p className="text-[11px] text-stone-500">
              {user.mainCrop} • {user.location}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className="p-2 rounded-lg bg-stone-100 text-stone-700"
          aria-label="Profile"
        >
          <User className="w-4 h-4" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6 max-w-6xl w-full mx-auto">
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-stone-500">Loading module...</div>
          }
        >
          {activeTab === 'home' && <ChatbotModule />}
          {activeTab === 'disease' && <DiseaseModule />}
          {activeTab === 'weather' && <WeatherModule />}
          {activeTab === 'market' && <MarketSchemesModule />}
          {activeTab === 'diary' && <DiaryQueriesModule />}
          {activeTab === 'community' && <CommunityModule />}
          {activeTab === 'profile' && <ProfileModule />}
        </Suspense>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-stone-200 flex justify-around py-1.5 z-20">
        {NAV_ITEMS.filter((i) => i.id !== 'profile').map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
                active ? 'text-brand-700 font-semibold' : 'text-stone-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainShell />
    </AuthProvider>
  );
}
