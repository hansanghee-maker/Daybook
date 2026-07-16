"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Sparkles } from "lucide-react";
import { ScreenContainer } from "@/components/ScreenContainer";
import { BottomNavigation } from "@/components/BottomNavigation";
import { DailyEntryCard } from "@/components/DailyEntryCard";
import { EmptyState } from "@/components/EmptyState";
import { useAppStore } from "@/lib/store";
import { todayISO } from "@/lib/date";
import { allSavedItems, monthlySummary } from "@/lib/entry-stats";

export default function HomePage() {
  const router = useRouter();
  const { user, entries, getSavedEntryByDate, ready } = useAppStore();

  useEffect(() => {
    if (ready && !user.onboardingCompleted) {
      router.replace("/onboarding");
    }
  }, [ready, user.onboardingCompleted, router]);

  if (!ready) return null;

  const today = todayISO();
  const todayEntry = getSavedEntryByDate(today);
  const now = new Date();
  const summary = monthlySummary(entries, now.getFullYear(), now.getMonth());
  const recentItems = allSavedItems(entries)
    .sort((a, b) => (b.item.savedAt ?? "").localeCompare(a.item.savedAt ?? ""))
    .slice(0, 3);

  return (
    <>
      <ScreenContainer withBottomNav>
        <div className="flex flex-col gap-1 pt-2">
          <span className="text-sm font-medium text-muted-foreground">TodayPhrase</span>
          <h1 className="text-2xl font-bold leading-snug tracking-tight text-foreground whitespace-pre-line">
            {todayEntry ? "오늘도 잘 남겼어요." : "오늘도 내 하루를\n영어로 남겨볼까요?"}
          </h1>
        </div>

        {todayEntry ? (
          <DailyEntryCard entry={todayEntry} />
        ) : (
          <EmptyState
            title="오늘의 영어가 아직 없어요."
            action={
              <Link
                href="/entry/new"
                className="mt-1 flex h-11 w-full items-center justify-center rounded-2xl bg-black px-6 text-sm font-semibold text-white"
              >
                오늘 기록 만들기
              </Link>
            }
          />
        )}

        <div className="flex flex-col gap-3 rounded-3xl border border-border bg-white p-5">
          <p className="text-sm font-semibold text-foreground">이번 달 요약</p>
          <div className="flex justify-around">
            <SummaryStat label="기록한 날" value={summary.recordedDays} />
            <SummaryStat label="저장한 핵심 표현" value={summary.savedCoreExpressions} />
            <SummaryStat label="저장한 문장" value={summary.savedSentences} />
          </div>
        </div>

        {recentItems.length > 0 ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-foreground">최근 표현</p>
            <div className="flex flex-col gap-2">
              {recentItems.map(({ item, entryId }) => (
                <Link
                  key={item.id}
                  href={`/phrasebook/${item.id}?entry=${entryId}`}
                  className="flex items-center justify-between rounded-2xl border border-border bg-white px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium text-foreground">{item.english}</p>
                    <p className="truncate text-sm text-muted-foreground">{item.korean}</p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        <Link
          href="/diary-preview"
          className="flex items-center gap-4 rounded-3xl border border-border bg-zinc-50/70 p-5"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
            <Sparkles className="size-5 text-foreground" />
          </span>
          <div className="flex-1">
            <p className="text-[15px] font-semibold text-foreground">
              작은 기록이 쌓이면
              <br />한 달의 영어 다이어리가 됩니다.
            </p>
          </div>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      </ScreenContainer>
      <BottomNavigation />
    </>
  );
}

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-lg font-bold text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
