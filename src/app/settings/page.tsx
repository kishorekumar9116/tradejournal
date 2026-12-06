"use client";

import { useState } from "react";
import {
  User,
  Bell,
  Shield,
  Sliders,
  CheckCircle2,
  Download,
  RotateCcw,
} from "lucide-react";
import { useJournalSettings } from "@/lib/hooks";
import { DEFAULT_JOURNAL_SETTINGS, JournalSettings } from "@/lib/settings";

type SettingsTab = "profile" | "trading" | "notifications" | "security";

export default function SettingsPage() {
  const [savedSettings, saveSettings] = useJournalSettings();
  const [draft, setDraft] = useState<JournalSettings>(savedSettings);
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleTabChange = (tab: SettingsTab) => {
    setActiveTab(tab);
    setSaveMessage(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(draft);
    setSaveMessage("Settings saved successfully!");
    setTimeout(() => setSaveMessage(null), 3500);
  };

  const handleResetDefaults = () => {
    if (!confirm("Reset all preferences to default values?")) return;
    setDraft(DEFAULT_JOURNAL_SETTINGS);
    saveSettings(DEFAULT_JOURNAL_SETTINGS);
    setSaveMessage("Preferences reset to defaults.");
    setTimeout(() => setSaveMessage(null), 3500);
  };

  const handleExportBackup = async () => {
    setIsExporting(true);
    try {
      const [tradesRes, goalsRes] = await Promise.all([
        fetch("/api/trades"),
        fetch("/api/goals"),
      ]);
      const tradesData = tradesRes.ok ? await tradesRes.json() : { trades: [] };
      const goalsData = goalsRes.ok ? await goalsRes.json() : [];

      const backup = {
        exportedAt: new Date().toISOString(),
        settings: draft,
        trades: tradesData.trades || [],
        goals: goalsData,
      };

      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `myjournal-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSaveMessage("Journal backup downloaded!");
    } catch {
      setSaveMessage("Could not export backup.");
    } finally {
      setIsExporting(false);
    }
  };

  const tabs: { id: SettingsTab; label: string; icon: typeof User }[] = [
    { id: "profile", label: "Profile", icon: User },
    { id: "trading", label: "Trading Defaults", icon: Sliders },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Data & Privacy", icon: Shield },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your profile, trading defaults, notifications, and data backups.
        </p>
      </div>

      {saveMessage && (
        <div className="mb-6 p-4 rounded-xl bg-trade-green/10 border border-trade-green/30 text-trade-green text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-left transition-colors ${
                activeTab === tab.id
                  ? "bg-secondary/70 text-foreground border border-border"
                  : "text-muted-foreground hover:bg-secondary/30 hover:text-foreground"
              }`}
            >
              <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? "text-primary" : ""}`} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="md:col-span-2">
          <form onSubmit={handleSave} className="bg-card border border-border rounded-2xl p-6">
            {activeTab === "profile" && (
              <>
                <h2 className="text-xl font-semibold mb-6">Profile Settings</h2>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={draft.firstName}
                        onChange={(e) => setDraft({ ...draft, firstName: e.target.value })}
                        className="w-full bg-background border border-border rounded-lg px-4 py-2"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Last Name</label>
                      <input
                        type="text"
                        value={draft.lastName}
                        onChange={(e) => setDraft({ ...draft, lastName: e.target.value })}
                        className="w-full bg-background border border-border rounded-lg px-4 py-2"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      className="w-full bg-background border border-border rounded-lg px-4 py-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Journal Tier / Account Label
                    </label>
                    <input
                      type="text"
                      value={draft.planLabel}
                      onChange={(e) => setDraft({ ...draft, planLabel: e.target.value })}
                      className="w-full bg-background border border-border rounded-lg px-4 py-2"
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === "trading" && (
              <>
                <h2 className="text-xl font-semibold mb-6">Trading Defaults</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Default Market
                    </label>
                    <select
                      value={draft.defaultMarket}
                      onChange={(e) => setDraft({ ...draft, defaultMarket: e.target.value })}
                      className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground"
                    >
                      <option value="Forex">Forex</option>
                      <option value="Crypto">Crypto</option>
                      <option value="Indices">Indices</option>
                      <option value="Commodities">Commodities</option>
                      <option value="Stocks">Stocks</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Default Session
                    </label>
                    <select
                      value={draft.defaultSession}
                      onChange={(e) => setDraft({ ...draft, defaultSession: e.target.value })}
                      className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground"
                    >
                      <option value="Asian">Asian</option>
                      <option value="London">London</option>
                      <option value="New York">New York</option>
                      <option value="Overlap">Overlap</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Default Risk Per Trade (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="100"
                      value={draft.defaultRiskPercent}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          defaultRiskPercent: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full bg-background border border-border rounded-lg px-4 py-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Reference Account Balance ($)
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={draft.accountBalance}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          accountBalance: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full bg-background border border-border rounded-lg px-4 py-2"
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === "notifications" && (
              <>
                <h2 className="text-xl font-semibold mb-6">Notification Preferences</h2>
                <div className="space-y-4">
                  {[
                    {
                      key: "dailySummary" as const,
                      title: "Daily Review Reminders",
                      desc: "Highlight unreviewed trades and daily P/L summaries.",
                    },
                    {
                      key: "goalAlerts" as const,
                      title: "Goal Milestone Alerts",
                      desc: "Show visual milestones when profit targets approach completion.",
                    },
                    {
                      key: "riskAlerts" as const,
                      title: "Risk Adherence Warnings",
                      desc: "Flag trades that exceed your default risk percentage.",
                    },
                  ].map((item) => {
                    const enabled = draft.notifications[item.key];
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 border border-border"
                      >
                        <div>
                          <p className="font-medium text-sm">{item.title}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              notifications: {
                                ...draft.notifications,
                                [item.key]: !enabled,
                              },
                            })
                          }
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            enabled
                              ? "bg-trade-green/20 text-trade-green border border-trade-green/40"
                              : "bg-secondary text-muted-foreground border border-border"
                          }`}
                        >
                          {enabled ? "Enabled" : "Disabled"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {activeTab === "security" && (
              <>
                <h2 className="text-xl font-semibold mb-6">Data &amp; Privacy</h2>
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 border border-border">
                    <div>
                      <p className="font-medium text-sm">Confirm Before Deletions</p>
                      <p className="text-xs text-muted-foreground">
                        Ask for confirmation before deleting trades, screenshots, or goals.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          privacy: {
                            ...draft.privacy,
                            confirmDeletions: !draft.privacy.confirmDeletions,
                          },
                        })
                      }
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        draft.privacy.confirmDeletions
                          ? "bg-trade-green/20 text-trade-green border border-trade-green/40"
                          : "bg-secondary text-muted-foreground border border-border"
                      }`}
                    >
                      {draft.privacy.confirmDeletions ? "Enabled" : "Disabled"}
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-secondary/30 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm">Export Full Journal Backup</p>
                      <p className="text-xs text-muted-foreground">
                        Download all trades, goals, and preferences as a JSON archive.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      disabled={isExporting}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-secondary border border-border hover:bg-secondary/80 transition-colors disabled:opacity-50"
                    >
                      <Download className="w-4 h-4 text-primary" />
                      {isExporting ? "Exporting..." : "Download JSON"}
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="pt-6 mt-6 border-t border-border flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset to Defaults
              </button>

              <button
                type="submit"
                className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
