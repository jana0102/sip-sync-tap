import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronRight,
  Droplets,
  GlassWater,
  House,
  Moon,
  Plus,
  Radio,
  Settings2,
  Sun,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Onboarding } from "@/components/sipsync/Onboarding";
import { ProgressRing } from "@/components/sipsync/ProgressRing";
import { QuickAddSheet } from "@/components/sipsync/QuickAddSheet";
import { BottlesView } from "@/components/sipsync/BottlesView";
import { SettingsView } from "@/components/sipsync/SettingsView";
import { HistoryView, type HistoryRange } from "@/components/sipsync/HistoryView";
import {
  computeStreakInfo,
  forgivenessMessage,
  formatAmount,
  startOfDay,
  toneMessage,
  totalForDay,
  useSipSync,
} from "@/lib/sipsync-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SipSync — Your daily hydration" },
      {
        name: "description",
        content:
          "Your water, your rhythm. Track daily hydration, personal goals, and your drinking history with SipSync.",
      },
      { property: "og:title", content: "SipSync — Your daily hydration" },
      {
        property: "og:description",
        content:
          "Your water, your rhythm. A personal space for daily hydration, goals, and drinking history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

type AppTab = "today" | "history" | "bottles" | "settings";

const screenTitles: Record<AppTab, string> = {
  today: "Today",
  history: "History",
  bottles: "Bottles",
  settings: "Settings",
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning.";
  if (hour < 18) return "Good afternoon.";
  return "Good evening.";
}

function TabButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      variant="app"
      type="button"
      className={`tab-button ${active ? "tab-button-active" : ""}`}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
    >
      <span className="tab-icon">{icon}</span>
      <span>{label}</span>
    </Button>
  );
}

function Home() {
  const {
    state,
    addLog,
    removeLog,
    completeOnboarding,
    updateOnboarding,
    setPresets,
    setStickers,
    clearLogs,
    resetAll,
  } = useSipSync();
  const [hydrated, setHydrated] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>("today");
  const [flash, setFlash] = useState(0);
  const [range, setRange] = useState<HistoryRange>("week");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setHydrated(true);
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    if (hydrated) window.scrollTo({ top: 0, behavior: "instant" });
  }, [activeTab, hydrated]);

  const today = startOfDay(Date.now());
  const todayMl = useMemo(() => totalForDay(state.logs, today), [state.logs, today]);
  const streakInfo = useMemo(
    () => computeStreakInfo(state.logs, state.onboarding.goalMl),
    [state.logs, state.onboarding.goalMl],
  );
  const todayLogs = state.logs.filter((log) => log.ts >= today);
  const percent = Math.min(100, Math.round((todayMl / state.onboarding.goalMl) * 100));
  const remaining = Math.max(0, state.onboarding.goalMl - todayMl);

  const handleAdd = (ml: number, source = "Manual") => {
    const entry = addLog(ml, source);
    setFlash((value) => value + 1);
    navigator.vibrate?.(30);
    toast(`${formatAmount(ml, state.onboarding.unit)} added`, {
      description: `Today: ${formatAmount(todayMl + ml, state.onboarding.unit)}`,
      action: { label: "Undo", onClick: () => removeLog(entry.id) },
    });
  };

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  const selectTab = (tab: AppTab) => {
    setQuickOpen(false);
    setActiveTab(tab);
  };

  if (!hydrated) return <div className="min-h-dvh bg-background" />;
  if (!state.onboarding.completed) {
    return (
      <>
        <Onboarding onComplete={completeOnboarding} />
        <Toaster position="top-center" />
      </>
    );
  }

  return (
    <div className="app-canvas min-h-dvh">
      <div className="app-shell">
        <header className="app-header">
          <div className="app-header-copy">
            {activeTab === "today" ? (
              <>
                <span className="wordmark">
                  sipsync<span>.</span>
                </span>
                <span className="app-header-subtitle">Hydration, quietly.</span>
              </>
            ) : (
              <>
                <span className="app-header-kicker">SipSync</span>
                <span className="app-screen-name">{screenTitles[activeTab]}</span>
              </>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="appearance-button"
            title={dark ? "Light appearance" : "Dark appearance"}
            aria-label={dark ? "Light appearance" : "Dark appearance"}
            onClick={toggleTheme}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
        </header>

        <main className="app-main">
          {activeTab === "today" && (
            <div className="app-screen today-screen" key="today">
              <section className="today-intro">
                <div>
                  <p className="today-date">
                    {new Date().toLocaleDateString("en", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <h1>{greeting()}</h1>
                </div>
                <div className="streak-badge">
                  <span>{streakInfo.streak}</span>
                  <small>day streak</small>
                </div>
              </section>

              <section className="ring-area" aria-label="Today's hydration progress">
                <ProgressRing
                  currentMl={todayMl}
                  goalMl={state.onboarding.goalMl}
                  unit={state.onboarding.unit}
                  onTap={() => setQuickOpen(true)}
                  pulseKey={flash}
                  size={282}
                />
                <div className="today-progress-copy">
                  <strong>{toneMessage(percent, streakInfo.streak)}</strong>
                  <span>
                    <i className="status-dot" /> {percent}% of your goal{" "}
                    {percent >= 100 && <Check />}
                  </span>
                </div>
              </section>

              <section className="remaining-card">
                <div>
                  <span>{remaining ? "Left for today" : "Daily goal"}</span>
                  <strong>
                    {remaining
                      ? formatAmount(remaining, state.onboarding.unit)
                      : "Beautifully done"}
                  </strong>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Add water"
                  onClick={() => setQuickOpen(true)}
                >
                  <Plus />
                </Button>
              </section>
              {forgivenessMessage(streakInfo.forgiveness) && (
                <p className="forgiveness-note">{forgivenessMessage(streakInfo.forgiveness)}</p>
              )}

              <section className="quick-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">One tap</span>
                    <h2>Quick add</h2>
                  </div>
                  <Button
                    variant="ghost"
                    className="section-link"
                    onClick={() => setQuickOpen(true)}
                  >
                    Custom <ChevronRight />
                  </Button>
                </div>
                <div className="app-list quick-list">
                  {state.presets.map((ml, index) => (
                    <Button
                      variant="app"
                      className="quick-row"
                      key={`${ml}-${index}`}
                      onClick={() => handleAdd(ml)}
                    >
                      <span className="quick-icon">
                        <GlassWater />
                      </span>
                      <span className="quick-label">
                        <strong>{formatAmount(ml, state.onboarding.unit)}</strong>
                        <span>
                          {index === 0
                            ? "A small sip"
                            : index === 1
                              ? "A fresh refill"
                              : "A little extra"}
                        </span>
                      </span>
                      <span className="quick-add-icon">
                        <Plus />
                      </span>
                    </Button>
                  ))}
                </div>
              </section>

              <section className="recent-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">Your rhythm</span>
                    <h2>Today’s sips</h2>
                  </div>
                  {todayLogs.length > 0 && (
                    <Button
                      variant="ghost"
                      className="section-link"
                      onClick={() => selectTab("history")}
                    >
                      All <ChevronRight />
                    </Button>
                  )}
                </div>
                {todayLogs.length ? (
                  <div className="app-list recent-list">
                    {todayLogs.slice(0, 4).map((log) => (
                      <div className="log-row" key={log.id}>
                        <span className="log-icon">
                          <Droplets />
                        </span>
                        <div className="log-copy">
                          <strong>{formatAmount(log.amountMl, state.onboarding.unit)}</strong>
                          <span>
                            {log.source} ·{" "}
                            {new Date(log.ts).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="row-action"
                          title="Remove entry"
                          aria-label={`Remove ${formatAmount(log.amountMl, state.onboarding.unit)} entry`}
                          onClick={() => removeLog(log.id)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Button
                    variant="app"
                    className="empty-state empty-add"
                    onClick={() => setQuickOpen(true)}
                  >
                    <span className="empty-icon">
                      <GlassWater />
                    </span>
                    <h3>A fresh start</h3>
                    <p>Tap here to log your first sip.</p>
                  </Button>
                )}
              </section>
            </div>
          )}

          {activeTab === "history" && (
            <div className="screen-with-title" key="history">
              <div className="screen-title-block">
                <h1>History</h1>
                <p>Notice your patterns, one day at a time.</p>
              </div>
              <HistoryView
                logs={state.logs}
                goalMl={state.onboarding.goalMl}
                unit={state.onboarding.unit}
                range={range}
                onRangeChange={setRange}
                onRemove={removeLog}
              />
            </div>
          )}

          {activeTab === "bottles" && (
            <div className="screen-with-title" key="bottles">
              <div className="screen-title-block">
                <h1>Bottles</h1>
                <p>Your water is one tap away.</p>
              </div>
              <BottlesView
                stickers={state.stickers}
                unit={state.onboarding.unit}
                onTap={(sticker) => handleAdd(sticker.amountMl, sticker.name)}
                onManage={() => selectTab("settings")}
              />
            </div>
          )}

          {activeTab === "settings" && (
            <div className="screen-with-title" key="settings">
              <div className="screen-title-block">
                <h1>Settings</h1>
                <p>Make SipSync feel like yours.</p>
              </div>
              <SettingsView
                onboarding={state.onboarding}
                presets={state.presets}
                stickers={state.stickers}
                dark={dark}
                onToggleTheme={toggleTheme}
                onUpdateOnboarding={updateOnboarding}
                onSetPresets={setPresets}
                onSetStickers={setStickers}
                onClearLogs={clearLogs}
                onResetAll={resetAll}
              />
            </div>
          )}
        </main>
      </div>

      <nav className="app-tab-bar" aria-label="App navigation">
        <TabButton
          active={activeTab === "today"}
          icon={<House />}
          label="Today"
          onClick={() => selectTab("today")}
        />
        <TabButton
          active={activeTab === "history"}
          icon={<ChartNoAxesColumnIncreasing />}
          label="History"
          onClick={() => selectTab("history")}
        />
        <Button
          variant="app"
          type="button"
          className="tab-add"
          aria-label="Add water"
          onClick={() => setQuickOpen(true)}
        >
          <span>
            <Plus />
          </span>
          <small>Add</small>
        </Button>
        <TabButton
          active={activeTab === "bottles"}
          icon={<Radio />}
          label="Bottles"
          onClick={() => selectTab("bottles")}
        />
        <TabButton
          active={activeTab === "settings"}
          icon={<Settings2 />}
          label="Settings"
          onClick={() => selectTab("settings")}
        />
      </nav>

      <QuickAddSheet
        open={quickOpen}
        onOpenChange={setQuickOpen}
        presets={state.presets}
        unit={state.onboarding.unit}
        onAdd={(ml) => handleAdd(ml)}
      />
      <Toaster position="top-center" />
    </div>
  );
}
