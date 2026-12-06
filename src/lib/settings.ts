export interface JournalSettings {
  firstName: string;
  lastName: string;
  email: string;
  planLabel: string;
  defaultMarket: string;
  defaultSession: string;
  defaultRiskPercent: number;
  accountBalance: number;
  currency: string;
  notifications: {
    dailySummary: boolean;
    goalAlerts: boolean;
    riskAlerts: boolean;
  };
  privacy: {
    hideBalances: boolean;
    confirmDeletions: boolean;
  };
}

export const DEFAULT_JOURNAL_SETTINGS: JournalSettings = {
  firstName: "Trader",
  lastName: "Pro",
  email: "trader@myjournal.app",
  planLabel: "Pro Journal",
  defaultMarket: "Forex",
  defaultSession: "London",
  defaultRiskPercent: 1.0,
  accountBalance: 10000,
  currency: "USD",
  notifications: {
    dailySummary: true,
    goalAlerts: true,
    riskAlerts: true,
  },
  privacy: {
    hideBalances: false,
    confirmDeletions: true,
  },
};

const SETTINGS_STORAGE_KEY = "myjournal-settings-v1";

export function loadJournalSettings(): JournalSettings {
  if (typeof window === "undefined") return DEFAULT_JOURNAL_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_JOURNAL_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<JournalSettings>;
    return {
      ...DEFAULT_JOURNAL_SETTINGS,
      ...parsed,
      notifications: {
        ...DEFAULT_JOURNAL_SETTINGS.notifications,
        ...(parsed.notifications ?? {}),
      },
      privacy: {
        ...DEFAULT_JOURNAL_SETTINGS.privacy,
        ...(parsed.privacy ?? {}),
      },
    };
  } catch {
    return DEFAULT_JOURNAL_SETTINGS;
  }
}

export function saveJournalSettings(settings: JournalSettings): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event("myjournal-settings-updated"));
}
