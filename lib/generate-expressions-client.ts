import type { EnglishLevel } from "@/types/user";
import type { TaskGroup } from "@/types/task-group";
import type { EntryTask } from "@/types/entry";

export async function fetchTaskGroups(
  tasks: Pick<EntryTask, "id" | "text">[],
  englishLevel: EnglishLevel
): Promise<TaskGroup[]> {
  const response = await fetch("/api/generate-expressions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tasks, englishLevel }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? `요청이 실패했어요. (${response.status})`);
  }

  const data = (await response.json()) as { taskGroups: TaskGroup[] };
  return data.taskGroups;
}
