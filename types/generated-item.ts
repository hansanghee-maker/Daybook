export type ItemType = "CORE_EXPRESSION" | "BASE_SENTENCE" | "RELATED_SENTENCE";

export type ExpansionType =
  | "why"
  | "how"
  | "difficulty"
  | "result"
  | "feeling"
  | "next";

export const EXPANSION_TYPE_LABEL: Record<ExpansionType, string> = {
  why: "왜",
  how: "어떻게",
  difficulty: "어려웠던 점",
  result: "결과",
  feeling: "느낌",
  next: "다음 행동",
};

export interface GeneratedItem {
  id: string;
  itemType: ItemType;
  english: string;
  korean: string;
  expansionType?: ExpansionType;
  isSelected: boolean;
  copiedCount: number;
  savedAt?: string;
}

export const ITEM_TYPE_LABEL: Record<ItemType, string> = {
  CORE_EXPRESSION: "핵심 표현",
  BASE_SENTENCE: "기본 문장",
  RELATED_SENTENCE: "연관 문장",
};

export function isPrimaryItemType(itemType: ItemType): boolean {
  return itemType === "CORE_EXPRESSION";
}
