import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  Map,
  BookOpen,
  FolderGit2,
  Globe,
  FileBadge,
  Briefcase,
  Bot,
  Bell,
  LogOut,
  Menu,
  X,
  User,
} from 'lucide-react';
import { apiFetch, setMemoryToken } from './api';
import type { ModuleId, TwinPayload } from './types';
import { LandingPage } from './components/LandingPage';
import { OnboardingModal } from './components/OnboardingModal';
import { DashboardHome } from './components/DashboardHome';
import { ModuleDiscover } from './components/ModuleDiscover';
import { ModuleRoadmap } from './components/ModuleRoadmap';
import { ModuleLearn } from './components/ModuleLearn';
import { ModuleBuild } from './components/ModuleBuild';
import { ModuleOpportunities } from './components/ModuleOpportunities';
import { ModuleIdentity } from './components/ModuleIdentity';
import { ModulePlacements } from './components/ModulePlacements';
import { ModuleAIAgent } from './components/ModuleAIAgent';

const NAV_ITEMS: Array<{ id: ModuleId; label: string; icon: any }> = [
  { id: 'dashboard', label: 'Analytics Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: '01. Discover & Guide', icon: Compass },
  { id: 'roadmap', label: '02. Career Roadmap', icon: Map },
  { id: 'learn', label: '03. Learn & Upskill', icon: BookOpen },
  { id: 'build', label: '04. Build & Showcase', icon: FolderGit2 },
  { id: 'opportunities', label: '05. Opportunities', icon: Globe },
  { id: 'identity', label: '06. Resume & Identity', icon: FileBadge },
  { id: 'placements', label: '07. Placements & Mocks', icon: Briefcase },
  { id: 'mentor', label: '08. AI Career Agent', icon: Bot },
  { id: 'profile', label: 'Student Profile', icon: User },
];

export default function App() {
  const [twin, setTwin] = useState<TwinPayload | null>(null);
  const [booting, setBooting] = useState(true);
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [learnTrackHint, setLearnTrackHint] = useState<string | undefined>(undefined);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    apiFetch<TwinPayload>('/api/auth/me')
      .then((data) => setTwin(data))
      .catch(() => setTwin(null))
      .finally(() => setBooting(false));
  }, []);

  const handleNavigate = (mod: ModuleId, trackHint?: string) => {
    setLearnTrackHint(trackHint);
    setActiveModule(mod);
    setMobileNavOpen(false);
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST', body: JSON.stringify({}) });
    } catch {
      // ignore
    }
    setMemoryToken(null);
    setTwin(null);
    setActiveModule('dashboard');
  };

  const handleMarkNotificationsRead = async () => {
    try {
      const updated = await apiFetch<TwinPayload>('/api/notifications/read-all', {
        method: 'PATCH',
        body: JSON.stringify({}),
      });
      setTwin(updated);
    } catch (err) {
      console.error(err);
    }
  };

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
        Loading CareerOS Digital Twin...
      </div>
    );
  }

  if (!twin) {
    return <LandingPage onAuthenticated={(payload) => setTwin(payload)} />;
  }

  const unreadCount = twin.snapshot.notifications.filter((n) => n.is_read === 0).length;
  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {twin.snapshot.profile.onboarding_completed === 0 && (
        <OnboardingModal
          twin={twin}
          onComplete={(updated) => setTwin(updated)}
          onSkipToDiscover={() => handleNavigate('discover')}
        />
      )}

      {/* Desktop Left Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="border-b border-slate-200 px-6 py-5">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 cursor-pointer"
          >
            CareerOS
          </button>
          <div className="mt-1 text-xs text-slate-500">Readiness: <span className="font-mono font-bold text-blue-800">{twin.readiness.overallScore}/100</span></div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'bg-blue-800 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <img
              src={twin.snapshot.profile.avatar_url || '/src/assets/images/avatar_student_default_1796311716880.jpg'}
              alt={twin.snapshot.profile.full_name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full border border-slate-200 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold text-slate-900">{twin.snapshot.profile.full_name}</div>
              <div className="truncate text-xs text-slate-500">{twin.snapshot.profile.academic_year}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setMobileNavOpen(false)} />
          <div className="relative z-10 flex w-72 flex-col bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <span className="font-display text-lg font-bold text-slate-900">CareerOS</span>
              <button type="button" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation" className="p-1.5 text-slate-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-3 flex-1 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold cursor-pointer ${
                      active ? 'bg-blue-800 text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Context Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="truncate text-xs font-medium text-slate-500">
              CareerOS <span className="mx-1">/</span> <span className="font-semibold text-slate-900">{activeNavMeta.label}</span>
            </div>
          </div>

          <div className="relative flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              aria-label="Notification and Reminder Centre"
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Bell className="h-4 w-4 text-slate-600" />
              <span className="hidden sm:inline">Reminders</span>
              {unreadCount > 0 && (
                <span className="font-mono text-xs font-bold text-amber-700">({unreadCount})</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Readiness {twin.readiness.overallScore}/100
            </button>

            {notifOpen && (
              <div className="absolute top-12 right-0 z-30 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-lg sm:w-96">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-slate-900">Notification & Reminder Centre</span>
                  <button
                    type="button"
                    onClick={handleMarkNotificationsRead}
                    className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto">
                  {twin.snapshot.notifications.length === 0 ? (
                    <div className="text-xs text-slate-500">No active notifications.</div>
                  ) : (
                    twin.snapshot.notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-lg border p-2.5 text-xs ${
                          n.is_read === 0 ? 'border-blue-200 bg-blue-50/70' : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="font-semibold text-slate-900">{n.title}</div>
                        <div className="mt-0.5 text-slate-600">{n.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeModule === 'dashboard' && <DashboardHome twin={twin} onNavigate={handleNavigate} />}
          {activeModule === 'discover' && (
            <ModuleDiscover twin={twin} onTwinUpdate={setTwin} onNavigate={handleNavigate} />
          )}
          {activeModule === 'roadmap' && <ModuleRoadmap twin={twin} onTwinUpdate={setTwin} />}
          {activeModule === 'learn' && (
            <ModuleLearn initialTrackId={learnTrackHint} onTwinUpdate={setTwin} onNavigate={handleNavigate} />
          )}
          {activeModule === 'build' && <ModuleBuild twin={twin} onTwinUpdate={setTwin} />}
          {activeModule === 'opportunities' && <ModuleOpportunities onTwinUpdate={setTwin} />}
          {activeModule === 'identity' && <ModuleIdentity twin={twin} onTwinUpdate={setTwin} defaultTab="resume" />}
          {activeModule === 'profile' && <ModuleIdentity twin={twin} onTwinUpdate={setTwin} defaultTab="profile" />}
          {activeModule === 'placements' && <ModulePlacements twin={twin} onTwinUpdate={setTwin} />}
          {activeModule === 'mentor' && <ModuleAIAgent twin={twin} />}
        </main>
      </div>
    </div>
  );
}
