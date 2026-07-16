import type { GeneratedItem } from "./generated-item";

export interface TaskGroup {
  id: string;
  sourceTaskId: string;
  sourceTaskText: string;
  category: string;
  items: GeneratedItem[];
}
