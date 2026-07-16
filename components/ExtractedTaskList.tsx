"use client";

import { TaskListInput, type TaskRow } from "@/components/TaskListInput";

interface ExtractedTaskListProps {
  rows: TaskRow[];
  onChange: (rows: TaskRow[]) => void;
}

export function ExtractedTaskList({ rows, onChange }: ExtractedTaskListProps) {
  return <TaskListInput rows={rows} onChange={onChange} placeholder="찾은 할일을 확인하거나 수정하세요" />;
}
