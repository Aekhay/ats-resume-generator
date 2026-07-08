"use client";

import { useEffect, useRef, useState } from "react";
import { UseFormWatch } from "react-hook-form";
import { ResumeData, resumeSchema } from "@/lib/schema";
import { emptyResume } from "@/lib/default-data";

const STORAGE_KEY = "resume-generator:data:v1";

export function loadSavedResume(): ResumeData {
  if (typeof window === "undefined") return emptyResume;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyResume;
    const parsed = resumeSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyResume;
  } catch {
    return emptyResume;
  }
}

export type SaveStatus = "idle" | "saving" | "saved";

/**
 * Watches the form and debounced-persists it to localStorage.
 * Returns a status flag the UI can show ("Saved just now" etc).
 */
export function useAutosave(watch: UseFormWatch<ResumeData>, delay = 600) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const subscription = watch((value) => {
      setStatus("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
          setStatus("saved");
        } catch {
          // localStorage unavailable (private mode / quota) — fail silently
        }
      }, delay);
    });
    return () => {
      subscription.unsubscribe();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [watch, delay]);

  return status;
}

export function clearSavedResume() {
  window.localStorage.removeItem(STORAGE_KEY);
}
