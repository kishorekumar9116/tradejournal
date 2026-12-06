"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_JOURNAL_SETTINGS,
  JournalSettings,
  loadJournalSettings,
  saveJournalSettings,
} from "@/lib/settings";

const emptySubscribe = () => () => {};

/**
 * Hydration-safe mounted check without setState-in-effect.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

let cachedRawSettings: string | null = null;
let cachedParsedSettings: JournalSettings = DEFAULT_JOURNAL_SETTINGS;

function subscribeToSettings(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    cachedRawSettings = null;
    callback();
  };
  window.addEventListener("storage", handler);
  window.addEventListener("myjournal-settings-updated", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("myjournal-settings-updated", handler);
  };
}

function getSettingsSnapshot(): JournalSettings {
  if (typeof window === "undefined") return DEFAULT_JOURNAL_SETTINGS;
  const raw = window.localStorage.getItem("myjournal-settings-v1");
  if (raw === cachedRawSettings) {
    return cachedParsedSettings;
  }
  cachedRawSettings = raw;
  cachedParsedSettings = loadJournalSettings();
  return cachedParsedSettings;
}

function getServerSettingsSnapshot(): JournalSettings {
  return DEFAULT_JOURNAL_SETTINGS;
}

export function useJournalSettings(): [JournalSettings, (next: JournalSettings) => void] {
  const settings = useSyncExternalStore(
    subscribeToSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  );

  const updateSettings = (next: JournalSettings) => {
    cachedRawSettings = null;
    saveJournalSettings(next);
  };

  return [settings, updateSettings];
}
