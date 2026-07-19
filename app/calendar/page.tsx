"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ScreenContainer } from "@/components/ScreenContainer";
import { BottomNavigation } from "@/components/BottomNavigation";
import { CalendarMonth } from "@/components/CalendarMonth";
import { TaskExpressionPreviewList } from "@/components/TaskExpressionPreview";
import { useAppStore } from "@/lib/store";
import { track } from "@/lib/analytics";
import { todayISO, formatFullDate } from "@/lib/date";
import { taskExpressionPreviews } from "@/lib/entry-stats";

export default function CalendarPage() {
  const { entries, getSavedEntryByDate, ready } = useAppStore();
  const today = todayISO();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(today);

  useEffect(() => {
    track("calendar_open", {
      month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          <div className="surface-card flex flex-col gap-5 p-5">
            <p className="text-sm font-semibold text-foreground">{formatFullDate(selectedDate)}</p>
            <TaskExpressionPreviewList rows={taskExpressionPreviews(selectedEntry)} />
            <Link
              href={`/entry/${selectedEntry.id}`}
              className="flex h-11 w-full items-center justify-center rounded-2xl bg-zinc-900 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              기록 열기
            </Link>
          </div>
        ) : (
          <div className="surface-card flex flex-col items-center gap-3 px-6 py-8 text-center">
            <p className="text-sm text-muted-foreground">이날은 저장된 기록이 없어요.</p>
            <Link
              href={`/entry/new?date=${selectedDate}`}
              className="flex h-11 w-full items-center justify-center rounded-2xl bg-zinc-100 text-sm font-semibold text-foreground transition-colors hover:bg-zinc-200"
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
