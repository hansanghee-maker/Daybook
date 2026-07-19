"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ListChecks, ImagePlus } from "lucide-react";
import { ScreenContainer, ScreenHeader } from "@/components/ScreenContainer";
import { BottomCTA } from "@/components/BottomCTA";
import { LoadingState } from "@/components/LoadingState";
import { TaskListInput, type TaskRow } from "@/components/TaskListInput";
import { ExtractedTaskList } from "@/components/ExtractedTaskList";
import {
  ScreenshotUploader,
  isAcceptedImageType,
  isWithinSizeLimit,
} from "@/components/ScreenshotUploader";
import { useAppStore } from "@/lib/store";
import { track } from "@/lib/analytics";
import { makeId } from "@/lib/id";
import { todayISO } from "@/lib/date";
import { savedEntries } from "@/lib/entry-stats";
import { extractTasksFromImage } from "@/lib/dummy-extraction";
import type { DailyEntry, EntryTask } from "@/types/entry";

type Step = "choose" | "text" | "screenshot-upload" | "extracting" | "screenshot-review";

function makeEmptyRows(count: number): TaskRow[] {
  return Array.from({ length: count }, () => ({ id: makeId("task"), text: "" }));
}

function EntryNewInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { entries, addEntry, getSavedEntryByDate, ready } = useAppStore();

  const targetDate = searchParams.get("date") ?? todayISO();
  const isFirstEntry = ready && savedEntries(entries).length === 0;
  const existingEntry = ready ? getSavedEntryByDate(targetDate) : undefined;

  const [step, setStep] = useState<Step>("choose");
  const [mergeIntoId, setMergeIntoId] = useState<string | null>(null);
  const [duplicateHandled, setDuplicateHandled] = useState(false);
  const [textRows, setTextRows] = useState<TaskRow[]>(() => makeEmptyRows(3));
  const [textError, setTextError] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [extractedRows, setExtractedRows] = useState<TaskRow[]>([]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const introTitle = isFirstEntry
    ? "오늘 한 일을 하나만\n남겨볼까요?"
    : "오늘 하루,\n어떻게 남겨볼까요?";
  const introDescription = isFirstEntry
    ? "일기처럼 쓰지 않아도 괜찮아요.\n할일 목록처럼 짧게 적으면 돼요."
    : "완료한 일도, 오늘 하려던 일도 괜찮아요.";

  function goToChoose(merge: string | null) {
    setMergeIntoId(merge);
    setDuplicateHandled(true);
  }

  function handleSelectFile(selected: File) {
    setFileError(null);
    if (!isAcceptedImageType(selected)) {
      setFileError("PNG, JPG, JPEG, WEBP 파일만 사용할 수 있어요.");
      return;
    }
    if (!isWithinSizeLimit(selected)) {
      setFileError("10MB 이하의 이미지를 올려주세요.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  function handleClearFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setFileError(null);
  }

  function handleRunExtraction() {
    if (!file) return;
    setStep("extracting");
    setTimeout(() => {
      const result = extractTasksFromImage(file.size);
      if (result.detectedTasks.length === 0) {
        setFileError("이미지에서 할일을 충분히 찾지 못했어요.\n직접 한 줄로 적어주세요.");
        setStep("screenshot-upload");
        return;
      }
      setExtractedRows(result.detectedTasks.map((text) => ({ id: makeId("task"), text })));
      setStep("screenshot-review");
    }, 900);
  }

  function createDraftAndNavigate(rows: TaskRow[], inputType: DailyEntry["inputType"]) {
    const trimmed = rows.map((row) => ({ ...row, text: row.text.trim() })).filter((row) => row.text.length > 0);
    if (trimmed.length === 0) {
      setTextError("오늘 한 일을 한 가지 이상 적어주세요.");
      return;
    }
    const tasks: EntryTask[] = trimmed.map((row, index) => ({
      id: row.id,
      text: row.text,
      source: inputType === "SCREENSHOT" ? "AI_EXTRACTED" : "USER_TYPED",
      sortOrder: index,
    }));
    const entry: DailyEntry = {
      id: makeId("entry"),
      entryDate: targetDate,
      inputType,
      imageDataUrl: inputType === "SCREENSHOT" ? previewUrl ?? undefined : undefined,
      tasks,
      taskGroups: [],
      status: "draft",
      createdAt: new Date().toISOString(),
    };
    addEntry(entry);
    track("todo_completed", { todo_count: tasks.length });
    const query = mergeIntoId ? `?mergeInto=${mergeIntoId}` : "";
    router.push(`/result/${entry.id}${query}`);
  }

  if (!ready) return null;

  if (existingEntry && !duplicateHandled) {
    return (
      <ScreenContainer className="flex flex-1 items-center justify-center pb-10 text-center">
        <div className="flex flex-col items-center gap-4">
          <p className="text-[15px] font-medium leading-relaxed text-foreground whitespace-pre-line">
            오늘 기록이 이미 있어요.{"\n"}새로운 내용을 기존 기록에 추가할까요?
          </p>
          <div className="flex w-full flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={() => goToChoose(existingEntry?.id ?? null)}
              className="h-12 w-full rounded-2xl bg-zinc-900 text-[15px] font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              기존 기록에 추가
            </button>
            <button
              type="button"
              onClick={() => router.push("/home")}
              className="h-12 w-full rounded-2xl text-[15px] font-medium text-muted-foreground"
            >
              취소
            </button>
          </div>
        </div>
      </ScreenContainer>
    );
  }

  if (step === "choose") {
    return (
      <ScreenContainer className="pb-32">
        <ScreenHeader title={introTitle} description={introDescription} />
        <div className="flex flex-col gap-3 pt-2">
          <button
            type="button"
            onClick={() => setStep("text")}
            className="surface-card flex items-center gap-4 p-5 text-left transition-shadow hover:shadow-[0_2px_8px_rgba(16,24,40,0.08)]"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-100">
              <ListChecks className="size-5 text-foreground" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-semibold text-foreground">직접 적기</span>
              <span className="text-sm text-muted-foreground">할일 목록처럼 짧게 적어요</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setStep("screenshot-upload")}
            className="surface-card flex items-center gap-4 p-5 text-left transition-shadow hover:shadow-[0_2px_8px_rgba(16,24,40,0.08)]"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-100">
              <ImagePlus className="size-5 text-foreground" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-semibold text-foreground">스크린샷 올리기</span>
              <span className="text-sm text-muted-foreground">할일이나 작업 화면을 업로드해요</span>
            </span>
          </button>
        </div>
      </ScreenContainer>
    );
  }

  if (step === "text") {
    return (
      <>
        <ScreenContainer className="pb-32">
          <ScreenHeader
            title="오늘 한 일을 적어주세요."
            description={"완료한 일도, 오늘 하려던 일도 괜찮아요.\n문장이 아니라 짧은 목록으로 적어주세요."}
          />
          <TaskListInput
            rows={textRows}
            onChange={(rows) => {
              setTextRows(rows);
              if (textError) setTextError(null);
            }}
          />
          {textError ? <p className="px-1 text-xs text-red-500">{textError}</p> : null}
        </ScreenContainer>
        <BottomCTA
          label="내 하루로 영어 만들기"
          onClick={() => createDraftAndNavigate(textRows, "TEXT")}
        />
      </>
    );
  }

  if (step === "screenshot-upload") {
    return (
      <>
        <ScreenContainer className="pb-32">
          <ScreenHeader title="오늘의 할일이나 작업 화면을 올려주세요." />
          <ScreenshotUploader previewUrl={previewUrl} onSelect={handleSelectFile} onClear={handleClearFile} error={fileError} />
        </ScreenContainer>
        <BottomCTA label="내용 읽어오기" disabled={!file} onClick={handleRunExtraction} />
      </>
    );
  }

  if (step === "extracting") {
    return (
      <LoadingState
        title={"화면에서\n할일을 찾고 있어요."}
        steps={["이미지 확인", "텍스트 인식", "할일 목록 정리"]}
        activeIndex={1}
      />
    );
  }

  return (
    <>
      <ScreenContainer className="pb-32">
        <ScreenHeader title="화면에서 이런 일을 찾았어요." />
        <ExtractedTaskList rows={extractedRows} onChange={setExtractedRows} />
      </ScreenContainer>
      <BottomCTA
        label="이 내용으로 영어 만들기"
        onClick={() => createDraftAndNavigate(extractedRows, "SCREENSHOT")}
      />
    </>
  );
}

export default function EntryNewPage() {
  return (
    <Suspense fallback={null}>
      <EntryNewInner />
    </Suspense>
  );
}
