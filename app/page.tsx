"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

const EXAMPLE_INPUT = ["교수님 피드백 반영", "발표 자료 수정", "친구 생일 선물 고르기"];
const EXAMPLE_OUTPUT = ["incorporate feedback", "revise presentation slides", "pick out a birthday gift"];

export default function LandingPage() {
  const router = useRouter();
  const { user, ready } = useAppStore();

  function handleStart() {
    if (!ready) return;
    router.push(user.onboardingCompleted ? "/entry/new" : "/onboarding");
  }

  return (
    <div className="flex flex-1 flex-col justify-between px-6 pb-8 pt-14">
      <div className="flex flex-col gap-10">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-black text-white">
            <Sparkles className="size-4" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            TodayPhrase
          </span>
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="text-[28px] font-bold leading-[1.35] tracking-tight text-foreground">
            오늘 한 일을 적으면
            <br />
            나만의 영어 표현이 쌓여요.
          </h1>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            영어 일기를 길게 쓰지 않아도 괜찮아요.
            <br />
            오늘 한 일을 할일 목록처럼 짧게 남겨보세요.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-3xl border border-border bg-zinc-50/60 p-5">
          <div className="flex flex-col gap-2">
            {EXAMPLE_INPUT.map((text, index) => (
              <div key={text} className="flex items-center gap-2 text-sm text-foreground">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-muted-foreground">
                  {index + 1}
                </span>
                {text}
              </div>
            ))}
          </div>
          <div className="my-1 flex items-center gap-2 text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            <ArrowRight className="size-3.5" />
            <div className="h-px flex-1 bg-border" />
          </div>
          <div className="flex flex-col gap-2">
            {EXAMPLE_OUTPUT.map((text) => (
              <div
                key={text}
                className="rounded-xl bg-white px-3 py-2 text-sm font-medium text-foreground shadow-sm"
              >
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Button
        onClick={handleStart}
        className="h-14 w-full rounded-2xl bg-black text-base font-semibold text-white hover:bg-zinc-800"
      >
        오늘의 영어 만들기
      </Button>
    </div>
  );
}
