"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ScreenContainer } from "@/components/ScreenContainer";
import { BottomNavigation } from "@/components/BottomNavigation";
import { CalendarMonth } from "@/components/CalendarMonth";
import { useAppStore } from "@/lib/store";
import { todayISO, formatDisplayDate } from "@/lib/date";
import { countSavedByTypes, savedItemsOf } from "@/lib/entry-stats";

export default function CalendarPage() {
  const { entries, getSavedEntryByDate, ready } = useAppStore();
  const today = todayISO();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(today);

  const markedDates = useMemo(
    () => new Set(entries.filter((e) => e.status === "saved").map((e) => e.entryDate)),
    [entries]
  );

  const selectedEntry = getSavedEntryByDate(selectedDate);

  function goPrevMonth() {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else {
      setMonth((m) => m + 1);
    }
  }

  if (!ready) return null;

  return (
    <>
      <ScreenContainer withBottomNav>
        <div className="pt-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">캘린더</h1>
        </div>
        <CalendarMonth
          year={year}
          month={month}
          markedDates={markedDates}
          selectedDate={selectedDate}
          todayISODate={today}
          onSelectDate={setSelectedDate}
          onPrevMonth={goPrevMonth}
          onNextMonth={goNextMonth}
        />

        {selectedEntry ? (
          <div className="flex flex-col gap-4 rounded-3xl border border-border bg-white p-5">
            <p className="text-sm font-semibold text-foreground">{formatDisplayDate(selectedDate)}</p>
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium text-muted-foreground">오늘 한 일</p>
              <ol className="flex flex-col gap-1.5">
                {selectedEntry.tasks.map((task, index) => (
                  <li key={task.id} className="flex gap-2 text-sm text-foreground">
                    <span className="text-muted-foreground">{index + 1}.</span>
                    {task.text}
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex gap-6 border-t border-border pt-3">
              <Stat label="핵심 표현" value={countSavedByTypes(selectedEntry, ["CORE_EXPRESSION"])} />
              <Stat
                label="문장"
                value={countSavedByTypes(selectedEntry, ["BASE_SENTENCE", "RELATED_SENTENCE"])}
              />
              <Stat label="전체" value={savedItemsOf(selectedEntry).length} />
            </div>
            <Link
              href={`/entry/${selectedEntry.id}`}
              className="flex h-11 w-full items-center justify-center rounded-2xl bg-black text-sm font-semibold text-white"
            >
              기록 열기
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-zinc-50/60 px-6 py-8 text-center">
            <p className="text-sm text-muted-foreground">이날은 저장된 기록이 없어요.</p>
            <Link
              href={`/entry/new?date=${selectedDate}`}
              className="flex h-11 w-full items-center justify-center rounded-2xl border border-border bg-white text-sm font-semibold text-foreground"
            >
              이 날짜에 기록 추가하기
            </Link>
          </div>
        )}
      </ScreenContainer>
      <BottomNavigation />
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-base font-bold text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
