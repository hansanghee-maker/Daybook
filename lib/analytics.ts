"use client";

import mixpanel from "mixpanel-browser";

// Mixpanel 프로젝트 토큰 (클라이언트 공개용 토큰이라 코드에 있어도 안전)
// 환경 변수 NEXT_PUBLIC_MIXPANEL_TOKEN이 있으면 그 값을 우선 사용
const TOKEN =
  process.env.NEXT_PUBLIC_MIXPANEL_TOKEN ?? "144b762a3e730f923558f267f94d2f8c";

const isDev = process.env.NODE_ENV === "development";

let initialized = false;

function ensureInit(): boolean {
  if (typeof window === "undefined" || !TOKEN) return false;
  if (!initialized) {
    mixpanel.init(TOKEN, {
      debug: isDev,
      track_pageview: false,
      persistence: "localStorage",
    });
    initialized = true;
  }
  return true;
}

export type AnalyticsEvent =
  | "todo_completed"
  | "expression_generated"
  | "expression_saved"
  | "expression_copied"
  | "expression_list_open"
  | "expression_detail_open"
  | "calendar_open";

export function track(event: AnalyticsEvent, properties?: Record<string, unknown>) {
  if (!ensureInit()) return;
  if (isDev) {
    console.log(`[mixpanel] ${event}`, properties ?? {});
  }
  mixpanel.track(event, properties);
}
