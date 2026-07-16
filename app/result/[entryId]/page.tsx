"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Accordion } from "@/components/ui/accordion";
import { ScreenContainer } from "@/components/ScreenContainer";
import { BottomCTA } from "@/components/BottomCTA";
import { LoadingState } from "@/components/LoadingState";
import { ErrorState } from "@/components/ErrorState";
import { TaskExpressionCard } from "@/components/TaskExpressionCard";
import { useAppStore } from "@/lib/store";
import { countSavedByTypes, savedItemsOf } from "@/lib/entry-stats";
import { generateSingleTaskGroup, generateTaskGroups, nextLevel } from "@/lib/dummy-generation";
import type { TaskGroup } from "@/types/task-group";

type Phase = "loading" | "error" | "result" | "saved";
type RuntimePhase = "idle" | "error" | "saved";

function ResultInner() {
  const params = useParams<{ entryId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, getEntry, updateEntry, removeEntry, ready } = useAppStore();

  const entryId = params.entryId;
  const mergeIntoId = searchParams.get("mergeInto");
  const entry = ready ? getEntry(entryId) : undefined;

  const [runtimePhase, setRuntimePhase] = useState<RuntimePhase>("idle");
  const [regeneratedTasks, setRegeneratedTasks] = useState<Set<string>>(new Set());
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedSummary, setSavedSummary] = useState({ core: 0, sentence: 0, chunk: 0 });
  const [finalEntryId, setFinalEntryId] = useState<string | null>(null);

  const phase: Phase =
    runtimePhase === "saved"
      ? "saved"
      : runtimePhase === "error"
        ? "error"
        : entry && entry.taskGroups.length > 0
          ? "result"
          : "loading";

  useEffect(() => {
    if (!ready || !entry || runtimePhase !== "idle" || entry.taskGroups.length > 0) return;
    const timer = setTimeout(() => {
      try {
        const taskGroups = generateTaskGroups(entry.tasks, user.englishLevel);
        updateEntry(entryId, (e) => ({ ...e, taskGroups }));
      } catch {
        setRuntimePhase("error");
      }
    }, 1400);
    return () => clearTimeout(timer);
  }, [ready, entry, runtimePhase, entryId, updateEntry, user.englishLevel]);

  if (!ready) return null;

  if (!entry) {
    return (
      <ErrorState
        title={"기록을 찾을 수 없어요."}
        primaryAction={{ label: "홈으로 이동", onClick: () => router.push("/home") }}
      />
    );
  }

  function toggleItem(groupId: string, itemId: string, checked: boolean) {
    setSaveError(null);
    updateEntry(entryId, (e) => ({
      ...e,
      taskGroups: e.taskGroups.map((group) =>
        group.id !== groupId
          ? group
          : {
              ...group,
              items: group.items.map((item) => (item.id === itemId ? { ...item, isSelected: checked } : item)),
            }
      ),
    }));
  }

  function selectAllInGroup(group: TaskGroup) {
    const allSelected = group.items.every((item) => item.isSelected);
    setSaveError(null);
    updateEntry(entryId, (e) => ({
      ...e,
      taskGroups: e.taskGroups.map((g) =>
        g.id !== group.id ? g : { ...g, items: g.items.map((item) => ({ ...item, isSelected: !allSelected })) }
      ),
    }));
  }

  function regenerateGroup(group: TaskGroup) {
    if (regeneratedTasks.has(group.sourceTaskId)) return;
    const level = nextLevel(user.englishLevel);
    const replacement = generateSingleTaskGroup(
      { id: group.sourceTaskId, text: group.sourceTaskText, source: "USER_TYPED", sortOrder: 0 },
      level
    );
    updateEntry(entryId, (e) => ({
      ...e,
      taskGroups: e.taskGroups.map((g) => (g.id === group.id ? replacement : g)),
    }));
    setRegeneratedTasks((prev) => new Set(prev).add(group.sourceTaskId));
  }

  function handleCopy(groupId: string, itemId: string) {
    updateEntry(entryId, (e) => ({
      ...e,
      taskGroups: e.taskGroups.map((group) =>
        group.id !== groupId
          ? group
          : {
              ...group,
              items: group.items.map((item) =>
                item.id === itemId ? { ...item, copiedCount: item.copiedCount + 1 } : item
              ),
            }
      ),
    }));
  }

  function handleSave() {
    if (!entry) return;
    const totalSelected = savedItemsOf(entry).length;
    if (totalSelected === 0) {
      setSaveError("저장할 표현이나 문장을 하나 이상 선택해주세요.");
      return;
    }
    const now = new Date().toISOString();
    setSavedSummary({
      core: countSavedByTypes(entry, ["CORE_EXPRESSION"]),
      sentence: countSavedByTypes(entry, ["BASE_SENTENCE", "RELATED_SENTENCE"]),
      chunk: countSavedByTypes(entry, ["REUSABLE_CHUNK"]),
    });

    const stampedGroups = entry.taskGroups.map((group) => ({
      ...group,
      items: group.items.map((item) => (item.isSelected ? { ...item, savedAt: item.savedAt ?? now } : item)),
    }));

    if (mergeIntoId) {
      updateEntry(mergeIntoId, (target) => ({
        ...target,
        tasks: [
          ...target.tasks,
          ...entry.tasks.map((task, index) => ({ ...task, sortOrder: target.tasks.length + index })),
        ],
        taskGroups: [...target.taskGroups, ...stampedGroups],
        savedAt: now,
      }));
      removeEntry(entry.id);
      setFinalEntryId(mergeIntoId);
    } else {
      updateEntry(entryId, (e) => ({ ...e, taskGroups: stampedGroups, status: "saved", savedAt: now }));
      setFinalEntryId(entryId);
    }
    setRuntimePhase("saved");
  }

  if (phase === "loading") {
    return (
      <LoadingState
        title={"오늘의 경험에서\n쓸 수 있는 영어를 찾고 있어요."}
        steps={["오늘 한 일 확인", "핵심 행동 찾기", "관련 표현 확장하기"]}
        activeIndex={1}
      />
    );
  }

  if (phase === "error") {
    return (
      <ErrorState
        title={"영어 표현을 불러오지 못했어요.\n작성한 내용은 그대로 유지되어 있어요."}
        primaryAction={{ label: "다시 시도", onClick: () => setRuntimePhase("idle") }}
        secondaryAction={{ label: "입력으로 돌아가기", onClick: () => router.back() }}
      />
    );
  }

  if (phase === "saved") {
    return (
      <ScreenContainer className="flex flex-1 flex-col items-center justify-center gap-8 pb-10 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-14 items-center justify-center rounded-full bg-black text-white">
            <span className="text-xl">✓</span>
          </div>
          <p className="text-lg font-semibold text-foreground">
            오늘의 경험이 영어 표현으로 저장됐어요.
          </p>
        </div>
        <div className="flex w-full justify-around rounded-3xl border border-border bg-white py-5">
          <SummaryStat label="핵심 표현" value={savedSummary.core} />
          <SummaryStat label="문장" value={savedSummary.sentence} />
          <SummaryStat label="활용 표현" value={savedSummary.chunk} />
        </div>
        <div className="flex w-full flex-col gap-2">
          <button
            type="button"
            onClick={() => router.push("/home")}
            className="h-12 w-full rounded-2xl bg-black text-[15px] font-semibold text-white"
          >
            홈에서 보기
          </button>
          <button
            type="button"
            onClick={() => router.push(`/entry/${finalEntryId}`)}
            className="h-12 w-full rounded-2xl text-[15px] font-medium text-muted-foreground"
          >
            오늘 기록 자세히 보기
          </button>
        </div>
      </ScreenContainer>
    );
  }

  const totalSelected = savedItemsOf(entry).length;

  return (
    <>
      <ScreenContainer className="pb-36">
        <p className="text-[15px] font-semibold leading-relaxed text-foreground whitespace-pre-line">
          {`오늘 한 일 ${entry.tasks.length}개에서\n영어 표현을 만들었어요.`}
        </p>
        <Accordion multiple defaultValue={entry.taskGroups[0] ? [entry.taskGroups[0].id] : []} className="flex flex-col gap-3">
          {entry.taskGroups.map((group, index) => (
            <TaskExpressionCard
              key={group.id}
              group={group}
              index={index}
              onToggleItem={(itemId, checked) => toggleItem(group.id, itemId, checked)}
              onSelectAll={() => selectAllInGroup(group)}
              onCopyItem={(itemId) => handleCopy(group.id, itemId)}
              onRegenerate={() => regenerateGroup(group)}
              regenerateDisabled={regeneratedTasks.has(group.sourceTaskId)}
            />
          ))}
        </Accordion>
        {saveError ? <p className="px-1 text-xs text-red-500">{saveError}</p> : null}
      </ScreenContainer>
      <BottomCTA label={`선택한 표현 ${totalSelected}개 저장하기`} onClick={handleSave} />
    </>
  );
}

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xl font-bold text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={null}>
      <ResultInner />
    </Suspense>
  );
}
