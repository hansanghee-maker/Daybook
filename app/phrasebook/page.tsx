"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ScreenContainer } from "@/components/ScreenContainer";
import { BottomNavigation } from "@/components/BottomNavigation";
import { PhrasebookCard } from "@/components/PhrasebookCard";
import { EmptyState } from "@/components/EmptyState";
import { useAppStore } from "@/lib/store";
import { track } from "@/lib/analytics";
import { allSavedItems } from "@/lib/entry-stats";
import { cn } from "@/lib/utils";

type TypeFilter = "ALL" | "CORE_EXPRESSION" | "SENTENCE";
type SortOrder = "newest" | "oldest";

const TYPE_FILTERS: { key: TypeFilter; label: string }[] = [
  { key: "ALL", label: "전체" },
  { key: "CORE_EXPRESSION", label: "핵심 표현" },
  { key: "SENTENCE", label: "문장" },
];

export default function PhrasebookPage() {
  const { entries, ready } = useAppStore();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  useEffect(() => {
    track("expression_list_open");
  }, []);

  const items = useMemo(() => allSavedItems(entries), [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = items.filter((entry) => {
      const matchesQuery =
        q.length === 0 ||
        entry.item.english.toLowerCase().includes(q) ||
        entry.item.korean.toLowerCase().includes(q);
      const matchesType =
        typeFilter === "ALL" ||
        (typeFilter === "SENTENCE"
          ? entry.item.itemType === "BASE_SENTENCE" || entry.item.itemType === "RELATED_SENTENCE"
          : entry.item.itemType === typeFilter);
      return matchesQuery && matchesType;
    });
    result = [...result].sort((a, b) => {
      const diff = (a.item.savedAt ?? "").localeCompare(b.item.savedAt ?? "");
      return sortOrder === "newest" ? -diff : diff;
    });
    return result;
  }, [items, query, typeFilter, sortOrder]);

  if (!ready) return null;

  return (
    <>
      <ScreenContainer withBottomNav>
        <div className="pt-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">표현집</h1>
        </div>

        <div className="surface-card flex items-center gap-2 rounded-2xl px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="영어 표현이나 한국어 뜻을 검색해보세요."
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-1 gap-1.5 overflow-x-auto no-scrollbar">
            {TYPE_FILTERS.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={() => setTypeFilter(filter.key)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  typeFilter === filter.key
                    ? "border-transparent bg-zinc-900 text-white"
                    : "border-transparent bg-white text-muted-foreground shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="shrink-0 rounded-full border-none bg-white px-2.5 py-1.5 text-xs font-medium text-foreground shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none"
          >
            <option value="newest">최근 저장순</option>
            <option value="oldest">오래된 순</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={items.length === 0 ? "아직 저장한 표현이 없어요." : "검색 결과가 없어요."}
            description={items.length === 0 ? "오늘의 기록을 남기고 표현을 저장해보세요." : undefined}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filtered.map(({ item, entryId, entryDate, sourceTaskText }) => (
              <PhrasebookCard
                key={item.id}
                item={item}
                entryId={entryId}
                entryDate={entryDate}
                sourceTaskText={sourceTaskText}
              />
            ))}
          </div>
        )}
      </ScreenContainer>
      <BottomNavigation />
    </>
  );
}
