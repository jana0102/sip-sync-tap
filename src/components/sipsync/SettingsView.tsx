import { useState } from "react";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Database,
  Droplets,
  Gauge,
  Moon,
  Plus,
  Radio,
  Sun,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { formatAmount, type OnboardingData, type SipState, type Unit } from "@/lib/sipsync-store";

type SettingsPage = "goal" | "reminders" | "presets" | "stickers" | "data" | null;

interface SettingsViewProps {
  onboarding: OnboardingData;
  presets: number[];
  stickers: SipState["stickers"];
  dark: boolean;
  onToggleTheme: () => void;
  onUpdateOnboarding: (data: Partial<OnboardingData>) => void;
  onSetPresets: (presets: number[]) => void;
  onSetStickers: (stickers: SipState["stickers"]) => void;
  onClearLogs: () => void;
  onResetAll: () => void;
}

const pageTitles: Record<Exclude<SettingsPage, null>, string> = {
  goal: "Daily goal",
  reminders: "Reminders",
  presets: "Quick add",
  stickers: "Bottle stickers",
  data: "Data & privacy",
};

function SettingsGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="settings-group">
      {title && <h2>{title}</h2>}
      <div className="settings-card">{children}</div>
    </section>
  );
}

function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="setting-control-row">
      <div>
        <strong>{label}</strong>
        {hint && <span>{hint}</span>}
      </div>
      <div className="setting-control">{children}</div>
    </div>
  );
}

export function SettingsView({
  onboarding,
  presets,
  stickers,
  dark,
  onToggleTheme,
  onUpdateOnboarding,
  onSetPresets,
  onSetStickers,
  onClearLogs,
  onResetAll,
}: SettingsViewProps) {
  const [page, setPage] = useState<SettingsPage>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const updatePreset = (index: number, value: number) => {
    const next = [...presets];
    next[index] = Math.max(1, Math.round(value));
    onSetPresets(next);
  };

  const updateSticker = (id: string, patch: Partial<SipState["stickers"][number]>) => {
    onSetStickers(
      stickers.map((sticker) => (sticker.id === id ? { ...sticker, ...patch } : sticker)),
    );
  };

  const addSticker = () => {
    onSetStickers([
      ...stickers,
      { id: crypto.randomUUID(), name: "New bottle", amountMl: 250, askEveryTime: false },
    ]);
  };

  const openPage = (next: Exclude<SettingsPage, null>) => {
    setConfirmReset(false);
    setConfirmClear(false);
    setPage(next);
  };

  if (page) {
    return (
      <div className="app-screen settings-screen settings-detail" key={page}>
        <Button variant="app" className="settings-back" onClick={() => setPage(null)}>
          <ChevronLeft /> Settings
        </Button>
        <h2 className="settings-detail-title">{pageTitles[page]}</h2>

        {page === "goal" && (
          <>
            <SettingsGroup>
              <div className="goal-setting-value">
                <span>Daily target</span>
                <strong>{formatAmount(onboarding.goalMl, onboarding.unit)}</strong>
              </div>
              <Slider
                value={[onboarding.goalMl]}
                min={500}
                max={5000}
                step={50}
                onValueChange={(value) =>
                  onUpdateOnboarding({ goalMl: value[0] ?? onboarding.goalMl })
                }
                aria-label="Daily goal"
              />
              <div className="slider-labels">
                <span>500 ml</span>
                <span>5 L</span>
              </div>
            </SettingsGroup>
            <SettingsGroup title="Preferences">
              <SettingRow label="Measurement">
                <div className="unit-toggle">
                  {(["ml", "oz"] as Unit[]).map((unit) => (
                    <Button
                      variant="app"
                      key={unit}
                      className={onboarding.unit === unit ? "unit-active" : ""}
                      onClick={() => onUpdateOnboarding({ unit })}
                    >
                      {unit}
                    </Button>
                  ))}
                </div>
              </SettingRow>
              <SettingRow label="Health syncing" hint="Recalculate your goal from synced data">
                <Switch
                  checked={onboarding.healthConnected}
                  onCheckedChange={(checked) => onUpdateOnboarding({ healthConnected: checked })}
                  aria-label="Health syncing"
                />
              </SettingRow>
            </SettingsGroup>
          </>
        )}

        {page === "reminders" && (
          <SettingsGroup>
            <SettingRow label="Allow reminders">
              <Switch
                checked={onboarding.remindersEnabled}
                onCheckedChange={(checked) => onUpdateOnboarding({ remindersEnabled: checked })}
                aria-label="Allow reminders"
              />
            </SettingRow>
            <SettingRow label="Smart reminders" hint="Adapts to your sipping pace">
              <Switch
                checked={onboarding.smartReminders}
                disabled={!onboarding.remindersEnabled}
                onCheckedChange={(checked) => onUpdateOnboarding({ smartReminders: checked })}
                aria-label="Smart reminders"
              />
            </SettingRow>
            {!onboarding.smartReminders && (
              <div className="reminder-frequency">
                <div>
                  <span>Reminder interval</span>
                  <strong>Every {onboarding.reminderHours}h</strong>
                </div>
                <Slider
                  value={[onboarding.reminderHours]}
                  min={1}
                  max={6}
                  step={1}
                  disabled={!onboarding.remindersEnabled}
                  onValueChange={(value) =>
                    onUpdateOnboarding({ reminderHours: value[0] ?? onboarding.reminderHours })
                  }
                  aria-label="Reminder interval"
                />
              </div>
            )}
          </SettingsGroup>
        )}

        {page === "presets" && (
          <>
            <p className="settings-help">
              Choose the three amounts shown on your Today screen and Add panel.
            </p>
            <SettingsGroup>
              {presets.map((preset, index) => (
                <div className="preset-setting" key={index}>
                  <Label htmlFor={`preset-${index}`}>Preset {index + 1}</Label>
                  <div className="setting-input-wrap">
                    <Input
                      id={`preset-${index}`}
                      type="number"
                      inputMode="numeric"
                      value={preset}
                      onChange={(event) => updatePreset(index, Number(event.target.value))}
                    />
                    <span>ml</span>
                  </div>
                </div>
              ))}
            </SettingsGroup>
          </>
        )}

        {page === "stickers" && (
          <>
            <p className="settings-help">
              Name each sticker and choose how much water one tap logs.
            </p>
            <div className="sticker-settings-list">
              {stickers.map((sticker) => (
                <div className="sticker-setting-card" key={sticker.id}>
                  <Input
                    value={sticker.name}
                    onChange={(event) => updateSticker(sticker.id, { name: event.target.value })}
                    aria-label="Sticker name"
                  />
                  <div className="setting-input-wrap">
                    <Input
                      type="number"
                      inputMode="numeric"
                      value={sticker.amountMl}
                      onChange={(event) =>
                        updateSticker(sticker.id, {
                          amountMl: Math.max(1, Number(event.target.value)),
                        })
                      }
                      aria-label="Sticker amount"
                    />
                    <span>ml</span>
                  </div>
                  <div className="sticker-setting-actions">
                    <label>
                      <Switch
                        checked={sticker.askEveryTime}
                        onCheckedChange={(checked) =>
                          updateSticker(sticker.id, { askEveryTime: checked })
                        }
                      />
                      Ask every time
                    </label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onSetStickers(stickers.filter((item) => item.id !== sticker.id))
                      }
                    >
                      <Trash2 /> Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="settings-full-button" onClick={addSticker}>
              <Plus /> Add sticker
            </Button>
          </>
        )}

        {page === "data" && (
          <>
            <SettingsGroup title="Your data">
              <p className="data-explainer">
                Your logs and preferences stay on this device. No account or cloud sync is used.
              </p>
              <SettingRow label="Clear drinking history" hint="Removes every logged entry">
                {confirmClear ? (
                  <div className="confirm-actions">
                    <Button variant="ghost" size="sm" onClick={() => setConfirmClear(false)}>
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        onClearLogs();
                        setConfirmClear(false);
                      }}
                    >
                      Clear
                    </Button>
                  </div>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => setConfirmClear(true)}>
                    Clear logs
                  </Button>
                )}
              </SettingRow>
            </SettingsGroup>
            <SettingsGroup title="Start over">
              <SettingRow label="Reset SipSync" hint="Wipes data and restarts onboarding">
                {confirmReset ? (
                  <div className="confirm-actions">
                    <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                      Cancel
                    </Button>
                    <Button variant="destructive" size="sm" onClick={onResetAll}>
                      Reset
                    </Button>
                  </div>
                ) : (
                  <Button variant="destructive" size="sm" onClick={() => setConfirmReset(true)}>
                    Reset
                  </Button>
                )}
              </SettingRow>
            </SettingsGroup>
          </>
        )}
      </div>
    );
  }

  const reminderLabel = !onboarding.remindersEnabled
    ? "Off"
    : onboarding.smartReminders
      ? "Smart"
      : `Every ${onboarding.reminderHours}h`;

  return (
    <div className="app-screen settings-screen">
      <div className="settings-goal-card">
        <span className="settings-goal-icon">
          <Droplets />
        </span>
        <div>
          <span>Your daily goal</span>
          <strong>{formatAmount(onboarding.goalMl, onboarding.unit)}</strong>
        </div>
        <Button variant="app" onClick={() => openPage("goal")}>
          Edit
        </Button>
      </div>

      <SettingsGroup title="Make it yours">
        <Button variant="app" className="settings-link-row" onClick={() => openPage("goal")}>
          <span className="settings-row-icon">
            <Gauge />
          </span>
          <span className="settings-row-copy">
            <strong>Daily goal</strong>
            <span>Target, units, and health</span>
          </span>
          <span className="settings-row-value">
            {formatAmount(onboarding.goalMl, onboarding.unit)}
          </span>
          <ChevronRight />
        </Button>
        <Button variant="app" className="settings-link-row" onClick={() => openPage("reminders")}>
          <span className="settings-row-icon">
            <Bell />
          </span>
          <span className="settings-row-copy">
            <strong>Reminders</strong>
            <span>Gentle nudges through the day</span>
          </span>
          <span className="settings-row-value">{reminderLabel}</span>
          <ChevronRight />
        </Button>
        <Button variant="app" className="settings-link-row" onClick={() => openPage("presets")}>
          <span className="settings-row-icon">
            <Plus />
          </span>
          <span className="settings-row-copy">
            <strong>Quick add</strong>
            <span>Your three favorite amounts</span>
          </span>
          <ChevronRight />
        </Button>
        <Button variant="app" className="settings-link-row" onClick={onToggleTheme}>
          <span className="settings-row-icon">{dark ? <Moon /> : <Sun />}</span>
          <span className="settings-row-copy">
            <strong>Appearance</strong>
            <span>Choose a light or dark canvas</span>
          </span>
          <span className="settings-row-value">{dark ? "Dark" : "Light"}</span>
          <ChevronRight />
        </Button>
      </SettingsGroup>

      <SettingsGroup title="Bottles & data">
        <Button variant="app" className="settings-link-row" onClick={() => openPage("stickers")}>
          <span className="settings-row-icon">
            <Radio />
          </span>
          <span className="settings-row-copy">
            <strong>Bottle stickers</strong>
            <span>Amounts and tap behavior</span>
          </span>
          <span className="settings-row-value">{stickers.length}</span>
          <ChevronRight />
        </Button>
        <Button variant="app" className="settings-link-row" onClick={() => openPage("data")}>
          <span className="settings-row-icon">
            <Database />
          </span>
          <span className="settings-row-copy">
            <strong>Data & privacy</strong>
            <span>Local storage and reset options</span>
          </span>
          <ChevronRight />
        </Button>
      </SettingsGroup>
      <p className="settings-version">SipSync · Your water, your rhythm.</p>
    </div>
  );
}
