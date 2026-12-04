"use client";

import { useSyncExternalStore } from "react";

export const resumes = {
  swe: {
    label: "SWE",
    path: "/Vaibhav_resume.pdf",
    filename: "Vaibhav_resume.pdf",
  },
  aiml: {
    label: "AI/ML",
    path: "/Vaibhav_AIML_resume.pdf",
    filename: "Vaibhav_AIML_resume.pdf",
  },
} as const;

export type ResumeId = keyof typeof resumes;

export type DownloadState = {
  phase: "idle" | "transferring" | "complete" | "error" | "cancelled";
  progress: number | null;
  origin: "contact" | "palette";
  dismissed: boolean;
};

const initial: DownloadState = {
  phase: "idle",
  progress: null,
  origin: "contact",
  dismissed: false,
};
const states: Record<ResumeId, DownloadState> = {
  swe: { ...initial },
  aiml: { ...initial },
};
const listeners = new Set<() => void>();
const controllers = new Map<ResumeId, AbortController>();
const cache = new Map<ResumeId, Blob>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const update = (id: ResumeId, next: Partial<DownloadState>) => {
  states[id] = { ...states[id], ...next };
  listeners.forEach((fn) => fn());
};

export function useResumeDownload(id: ResumeId) {
  return useSyncExternalStore(
    subscribe,
    () => states[id],
    () => initial,
  );
}

export function cancelResumeDownload(id: ResumeId) {
  controllers.get(id)?.abort();
}

export function dismissResumeDownload(id: ResumeId) {
  update(id, { dismissed: true });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function startResumeDownload(
  id: ResumeId,
  origin: DownloadState["origin"] = "contact",
) {
  if (controllers.has(id)) return;

  const cached = cache.get(id);
  if (cached) {
    update(id, { phase: "complete", progress: 100, origin, dismissed: false });
    triggerDownload(cached, resumes[id].filename);
    return;
  }

  const controller = new AbortController();
  controllers.set(id, controller);
  update(id, {
    phase: "transferring",
    progress: null,
    origin,
    dismissed: false,
  });

  try {
    const res = await fetch(resumes[id].path, { signal: controller.signal });
    if (!res.ok) throw new Error();

    const blob = await res.blob();
    if (controller.signal.aborted) return;

    cache.set(id, blob);
    update(id, { phase: "complete", progress: 100 });
    triggerDownload(blob, resumes[id].filename);
  } catch {
    update(id, {
      phase: controller.signal.aborted ? "cancelled" : "error",
      progress: null,
    });
  } finally {
    controllers.delete(id);
  }
}
