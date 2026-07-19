"use client";

import { useRef } from "react";
import { Plus } from "lucide-react";
import { makeId } from "@/lib/id";
import { TaskInputRow } from "@/components/TaskInputRow";

export interface TaskRow {
  id: string;
  text: string;
}

const MAX_ROWS = 7;

interface TaskListInputProps {
  rows: TaskRow[];
  onChange: (rows: TaskRow[]) => void;
  placeholder?: string;
}

export function TaskListInput({ rows, onChange, placeholder }: TaskListInputProps) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const pendingFocusId = useRef<string | null>(null);

  function updateRow(id: string, text: string) {
    onChange(rows.map((row) => (row.id === id ? { ...row, text } : row)));
  }

  function addRow(afterId?: string) {
    if (rows.length >= MAX_ROWS) return;
    const newRow: TaskRow = { id: makeId("task"), text: "" };
    if (!afterId) {
      onChange([...rows, newRow]);
    } else {
      const index = rows.findIndex((row) => row.id === afterId);
      const next = [...rows];
      next.splice(index + 1, 0, newRow);
      onChange(next);
    }
    pendingFocusId.current = newRow.id;
    requestAnimationFrame(() => {
      inputRefs.current[newRow.id]?.focus();
    });
  }

  function deleteRow(id: string) {
    if (rows.length <= 1) return;
    onChange(rows.filter((row) => row.id !== id));
  }

  function moveRow(id: string, direction: -1 | 1) {
    const index = rows.findIndex((row) => row.id === id);
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= rows.length) return;
    const next = [...rows];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-2.5">
      {rows.map((row, index) => (
        <TaskInputRow
          key={row.id}
          ref={(el) => {
            inputRefs.current[row.id] = el;
          }}
          index={index}
          value={row.text}
          placeholder={placeholder ?? `오늘 한 일 ${index + 1}`}
          onChange={(value) => updateRow(row.id, value)}
          onEnter={() => addRow(row.id)}
          onDelete={() => deleteRow(row.id)}
          onMoveUp={() => moveRow(row.id, -1)}
          onMoveDown={() => moveRow(row.id, 1)}
          canDelete={rows.length > 1}
          canMoveUp={index > 0}
          canMoveDown={index < rows.length - 1}
        />
      ))}
      {rows.length < MAX_ROWS ? (
        <button
          type="button"
          onClick={() => addRow()}
          className="flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-zinc-300 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-zinc-500 hover:text-foreground"
        >
          <Plus className="size-4" />
          할 일 추가
        </button>
      ) : null}
    </div>
  );
}
