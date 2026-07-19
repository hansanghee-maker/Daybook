"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMonthTitle, getMonthGrid, WEEKDAY_LABELS } from "@/lib/date";

interface CalendarMonthProps {
  year: number;
  month: number;
  markedDates: Set<string>;
  selectedDate: string | null;
  todayISODate: string;
  onSelectDate: (isoDate: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function CalendarMonth({
  year,
  month,
  markedDates,
  selectedDate,
  todayISODate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: CalendarMonthProps) {
  const cells = getMonthGrid(year, month);

  return (
    <div className="surface-card flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={onPrevMonth}
          aria-label="이전 달"
          className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-zinc-100"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-[15px] font-semibold text-foreground">
          {formatMonthTitle(year, month)}
        </span>
        <button
          type="button"
          onClick={onNextMonth}
          aria-label="다음 달"
          className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-zinc-100"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1.5 text-center">
        {cells.map((cell, index) => {
          if (!cell.isoDate) return <span key={index} />;
          const isMarked = markedDates.has(cell.isoDate);
          const isSelected = selectedDate === cell.isoDate;
          const isToday = todayISODate === cell.isoDate;
          return (
            <button
              key={cell.isoDate}
              type="button"
              onClick={() => onSelectDate(cell.isoDate!)}
              className="flex flex-col items-center gap-1 py-1"
            >
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-sm transition-colors",
                  isSelected && "bg-zinc-900 font-semibold text-white",
                  !isSelected && isToday && "bg-zinc-100 font-semibold text-foreground",
                  !isSelected && !isToday && "text-foreground"
                )}
              >
                {cell.date!.getDate()}
              </span>
              <span
                className={cn(
                  "size-1 rounded-full",
                  isMarked ? "bg-accent-blue" : "bg-transparent"
                )}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
