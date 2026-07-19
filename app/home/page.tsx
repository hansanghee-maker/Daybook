"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus } from "lucide-react";
import { ScreenContainer } from "@/components/ScreenContainer";
import { BottomNavigation } from "@/components/BottomNavigation";
import { DailyEntryCard } from "@/components/DailyEntryCard";
import { useAppStore } from "@/lib/store";
import { todayISO } from "@/lib/date";

export default function HomePage() {
  const router = useRouter();
  const { user, getSavedEntryByDate, ready } = useAppStore();

  useEffect(() => {
    if (ready && !user.onboardingCompleted) {
      router.replace("/onboarding");
    }
  }, [ready, user.onboardingCompleted, router]);

  if (!ready) return null;

  const today = todayISO();
  const todayEntry = getSavedEntryByDate(today);

  return (
    <>
      <ScreenContainer withBottomNav>
        <div className="flex flex-col gap-1.5 pt-2">
          <span className="text-[13px] font-semibold text-accent-blue">TodayPhrase</span>
          <h1 className="text-[22px] font-bold leading-snug tracking-tight text-foreground whitespace-pre-line">
            {todayEntry ? "오늘도 잘 남겼어요." : "오늘도 내 하루를\n영어로 남겨볼까요?"}
          </h1>
        </div>

        {todayEntry ? (
          <DailyEntryCard entry={todayEntry} />
        ) : (
          <div className="surface-card flex flex-col gap-4 p-5">
            <p className="text-[15px] font-medium leading-relaxed text-foreground">
              오늘 한 일을 한 줄씩 적으면
              <br />
              AI가 관련된 영어 표현을 만들어줘요.
            </p>
            <div className="flex items-center gap-2 rounded-2xl bg-zinc-50 p-3">
              <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">교수님 피드백 반영</p>
              <ArrowRight className="size-3.5 shrink-0 text-zinc-400" />
              <p className="min-w-0 flex-1 truncate text-right text-sm font-bold text-foreground">
                incorporate feedback
              </p>
            </div>
            <Link
              href="/entry/new"
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-900 text-[15px] font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              오늘 기록 만들기
            </Link>
          </div>
        )}

      </ScreenContainer>

      {todayEntry ? (
        <Link
          href="/entry/new"
          className="absolute bottom-24 right-5 z-20 flex h-13 items-center gap-1.5 rounded-full bg-zinc-900 pl-4 pr-5 text-[15px] font-semibold text-white shadow-[0_6px_16px_rgba(0,0,0,0.22)] transition-colors hover:bg-zinc-800"
        >
          <Plus className="size-5" strokeWidth={2.4} />
          할일 추가
        </Link>
      ) : null}

      <BottomNavigation />
    </>
  );
}
