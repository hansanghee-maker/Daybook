"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Check } from "lucide-react";
import { ScreenContainer, ScreenHeader } from "@/components/ScreenContainer";
import { BottomCTA } from "@/components/BottomCTA";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  ENGLISH_LEVEL_DESCRIPTION,
  ENGLISH_LEVEL_LABEL,
  LEARNING_GOAL_LABEL,
  type EnglishLevel,
  type LearningGoal,
} from "@/types/user";

const GOAL_OPTIONS = Object.keys(LEARNING_GOAL_LABEL) as LearningGoal[];
const LEVEL_OPTIONS = Object.keys(ENGLISH_LEVEL_LABEL) as EnglishLevel[];
const MAX_GOALS = 2;

export default function OnboardingPage() {
  const router = useRouter();
  const { setUser } = useAppStore();
  const [step, setStep] = useState<1 | 2>(1);
  const [goals, setGoals] = useState<LearningGoal[]>([]);
  const [level, setLevel] = useState<EnglishLevel | null>(null);

  function toggleGoal(goal: LearningGoal) {
    setGoals((prev) => {
      if (prev.includes(goal)) return prev.filter((g) => g !== goal);
      if (prev.length >= MAX_GOALS) return prev;
      return [...prev, goal];
    });
  }

  function handleFinish() {
    if (!level) return;
    setUser({ englishLevel: level, learningGoals: goals, onboardingCompleted: true });
    router.push("/entry/new");
  }

  return (
    <>
      {step === 2 ? (
        <button
          type="button"
          onClick={() => setStep(1)}
          aria-label="이전 단계"
          className="absolute left-4 top-6 z-10 flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-zinc-100"
        >
          <ChevronLeft className="size-5" />
        </button>
      ) : null}

      {step === 1 ? (
        <ScreenContainer className="pb-32">
          <StepDots current={1} />
          <ScreenHeader title="영어를 어디에 가장 많이 쓰고 싶나요?" description="최대 2개까지 선택할 수 있어요." />
          <div className="flex flex-col gap-2.5">
            {GOAL_OPTIONS.map((goal) => {
              const selected = goals.includes(goal);
              const disabled = !selected && goals.length >= MAX_GOALS;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  disabled={disabled}
                  className={cn(
                    "surface-card flex items-center justify-between rounded-2xl px-4 py-4 text-left text-[15px] font-medium ring-1 ring-transparent transition-all",
                    selected
                      ? "bg-accent-blue/8 text-foreground ring-accent-blue"
                      : "text-foreground",
                    disabled && "opacity-40"
                  )}
                >
                  {LEARNING_GOAL_LABEL[goal]}
                  {selected ? <Check className="size-4 shrink-0" /> : null}
                </button>
              );
            })}
          </div>
        </ScreenContainer>
      ) : (
        <ScreenContainer className="pb-32">
          <StepDots current={2} />
          <ScreenHeader title="어떤 난이도의 영어가 편한가요?" />
          <div className="flex flex-col gap-2.5">
            {LEVEL_OPTIONS.map((option) => {
              const selected = level === option;
              const info = ENGLISH_LEVEL_DESCRIPTION[option];
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setLevel(option)}
                  className={cn(
                    "surface-card flex flex-col gap-2 rounded-2xl px-4 py-4 text-left ring-1 ring-transparent transition-all",
                    selected ? "bg-accent-blue/8 ring-accent-blue" : ""
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-semibold text-foreground">
                      {ENGLISH_LEVEL_LABEL[option]}
                    </span>
                    {selected ? <Check className="size-4 text-accent-blue" /> : null}
                  </div>
                  <p className="text-sm text-muted-foreground">{info.description}</p>
                  <p className="rounded-lg bg-zinc-50 px-2.5 py-1.5 text-sm text-foreground">
                    {info.example}
                  </p>
                </button>
              );
            })}
          </div>
        </ScreenContainer>
      )}

      {step === 1 ? (
        <BottomCTA label="다음" disabled={goals.length === 0} onClick={() => setStep(2)} />
      ) : (
        <BottomCTA label="시작하기" disabled={!level} onClick={handleFinish} />
      )}
    </>
  );
}

function StepDots({ current }: { current: 1 | 2 }) {
  return (
    <div className="flex items-center gap-1.5">
      {[1, 2].map((step) => (
        <span
          key={step}
          className={cn(
            "h-1.5 rounded-full transition-all",
            step === current ? "w-6 bg-zinc-900" : "w-1.5 bg-zinc-300"
          )}
        />
      ))}
    </div>
  );
}
