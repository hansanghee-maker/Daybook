"use client";

import { Suspense, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { ScreenContainer } from "@/components/ScreenContainer";
import { SelectableEnglishItem } from "@/components/SelectableEnglishItem";
import { SectionLabel } from "@/components/SectionLabel";
import { useAppStore } from "@/lib/store";
import { track } from "@/lib/analytics";
import { formatFullDate } from "@/lib/date";
import { copyText } from "@/lib/clipboard";
import { ITEM_TYPE_LABEL } from "@/types/generated-item";

function PhrasebookDetailInner() {
  const params = useParams<{ itemId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { getEntry, incrementCopyCount, ready } = useAppStore();

  useEffect(() => {
    track("expression_detail_open");
  }, []);

  if (!ready) return null;

  const entryId = searchParams.get("entry");
  const entry = entryId ? getEntry(entryId) : undefined;
  const group = entry?.taskGroups.find((g) => g.items.some((item) => item.id === params.itemId));
  const item = group?.items.find((i) => i.id === params.itemId);

  if (!entry || !group || !item) {
    return (
      <ScreenContainer className="flex flex-1 items-center justify-center pb-10 text-center">
        <p className="text-[15px] text-muted-foreground">표현을 찾을 수 없어요.</p>
      </ScreenContainer>
    );
  }

  const relatedItems = group.items.filter((i) => i.id !== item.id && i.isSelected);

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
        <span className="w-fit rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-500">
          {ITEM_TYPE_LABEL[item.itemType]}
        </span>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[26px] font-bold leading-snug tracking-tight text-foreground">{item.english}</h1>
          <p className="text-[15px] text-muted-foreground">{item.korean}</p>
        </div>

        <button
          type="button"
          onClick={async () => {
            await copyText(item.english);
            track("expression_copied", {
              type: item.itemType === "CORE_EXPRESSION" ? "word" : "sentence",
            });
            incrementCopyCount(entry.id, item.id);
          }}
          className="h-12 w-full rounded-2xl bg-zinc-900 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-colors hover:bg-zinc-800"
        >
          문장 복사하기
        </button>

        <div className="surface-card flex flex-col gap-3 p-4">
          <DetailRow label="연결된 경험" value={group.sourceTaskText} />
          <DetailRow label="저장 날짜" value={item.savedAt ? formatFullDate(item.savedAt) : "-"} />
        </div>

        {relatedItems.length > 0 ? (
          <div className="flex flex-col gap-2">
            <SectionLabel>함께 저장한 표현</SectionLabel>
            <div className="surface-card flex flex-col divide-y divide-zinc-100 px-5 py-2">
              {relatedItems.map((related) => (
                <div key={related.id} className="py-3.5">
                  <SelectableEnglishItem
                    item={related}
                    showCheckbox={false}
                    emphasis="secondary"
                    onCopy={() => incrementCopyCount(entry.id, related.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </ScreenContainer>
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span className="truncate text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

export default function PhrasebookDetailPage() {
  return (
    <Suspense fallback={null}>
      <PhrasebookDetailInner />
    </Suspense>
  );
}
