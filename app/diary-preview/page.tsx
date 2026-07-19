"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, Check } from "lucide-react";
import { ScreenContainer } from "@/components/ScreenContainer";
import { useAppStore } from "@/lib/store";
import { formatMonthTitle } from "@/lib/date";

const SAMPLE_DIARY = [
  "This month, I worked on improving my portfolio.",
  "I revised the problem statement and incorporated feedback from my professor.",
  "I also prepared presentation materials and organized my design files.",
];

export default function DiaryPreviewPage() {
  const router = useRouter();
  const { diaryWaitlistJoined, joinDiaryWaitlist, ready } = useAppStore();

  if (!ready) return null;

  const now = new Date();
  const monthLabel = formatMonthTitle(now.getFullYear(), now.getMonth());

  return (
    <>
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="뒤로가기"
        className="absolute left-4 top-6 z-10 flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-zinc-100"
      >
        <ChevronLeft className="size-5" />
      </button>
      <ScreenContainer className="pb-10 pt-16">
        <div className="flex flex-col gap-3">
          <h1 className="text-2xl font-bold leading-snug tracking-tight text-foreground">
            한 달의 작은 기록이
            <br />한 편의 영어 다이어리가 됩니다.
          </h1>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            매일 저장한 경험과 표현을 바탕으로
            <br />
            AI가 한 달의 이야기를 자연스러운 영어 글로 정리해드려요.
          </p>
        </div>

        <div className="surface-card flex flex-col gap-3 p-5">
          <span className="w-fit rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-500">
            {monthLabel} 미리보기
          </span>
          <div className="flex flex-col gap-2.5">
            {SAMPLE_DIARY.map((line) => (
              <p key={line} className="text-[15px] leading-relaxed text-foreground">
                {line}
              </p>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          {diaryWaitlistJoined ? (
            <div className="flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl bg-zinc-100 text-[15px] font-semibold text-foreground">
              <Check className="size-4" />
              관심 등록 완료
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={joinDiaryWaitlist}
                className="h-12 w-full rounded-2xl bg-zinc-900 text-[15px] font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-colors hover:bg-zinc-800"
              >
                월간 영어 다이어리 출시 알림 받기
              </button>
              <button
                type="button"
                onClick={joinDiaryWaitlist}
                className="h-12 w-full rounded-2xl text-[15px] font-medium text-muted-foreground"
              >
                관심 있어요
              </button>
            </>
          )}
        </div>
      </ScreenContainer>
    </>
  );
}
