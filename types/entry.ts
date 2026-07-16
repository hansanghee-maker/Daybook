import type { TaskGroup } from "./task-group";

export type InputType = "TEXT" | "SCREENSHOT";

export type TaskSource = "USER_TYPED" | "AI_EXTRACTED" | "USER_EDITED";

export type EntryStatus = "draft" | "saved";

export interface EntryTask {
  id: string;
  text: string;
  source: TaskSource;
  sortOrder: number;
}

export interface DailyEntry {
  id: string;
  entryDate: string;
  inputType: InputType;
  imageDataUrl?: string;
  tasks: EntryTask[];
  taskGroups: TaskGroup[];
  status: EntryStatus;
  createdAt: string;
  savedAt?: string;
}
