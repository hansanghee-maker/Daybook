import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getAnthropicClient, GENERATION_MODEL } from "@/lib/anthropic";
import { makeId } from "@/lib/id";
import type { EnglishLevel } from "@/types/user";
import type { TaskGroup } from "@/types/task-group";
import type { ExpansionType, GeneratedItem, ItemType } from "@/types/generated-item";

interface RequestTask {
  id: string;
  text: string;
}

interface RequestBody {
  tasks: RequestTask[];
  englishLevel: EnglishLevel;
}

interface Bilingual {
  english: string;
  korean: string;
}

interface ApiTaskGroup {
  source_task_id: string;
  category: string;
  core_expression: Bilingual;
  base_sentence: Bilingual;
  related_sentences: Array<Bilingual & { expansion_type: string }>;
}

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    task_groups: {
      type: "array",
      items: {
        type: "object",
        properties: {
          source_task_id: { type: "string" },
          category: { type: "string", description: "1-3 word Korean category label, e.g. 학업, 업무, 운동, 식사, 일상" },
          core_expression: {
            type: "object",
            properties: {
              english: { type: "string" },
              korean: { type: "string" },
            },
            required: ["english", "korean"],
            additionalProperties: false,
          },
          base_sentence: {
            type: "object",
            properties: {
              english: { type: "string" },
              korean: { type: "string" },
            },
            required: ["english", "korean"],
            additionalProperties: false,
          },
          related_sentences: {
            type: "array",
            items: {
              type: "object",
              properties: {
                english: { type: "string" },
                korean: { type: "string" },
                expansion_type: {
                  type: "string",
                  enum: ["why", "how", "difficulty", "result", "feeling", "next"],
                },
              },
              required: ["english", "korean", "expansion_type"],
              additionalProperties: false,
            },
          },
        },
        required: [
          "source_task_id",
          "category",
          "core_expression",
          "base_sentence",
          "related_sentences",
        ],
        additionalProperties: false,
      },
    },
  },
  required: ["task_groups"],
  additionalProperties: false,
};

const SYSTEM_PROMPT = `You generate English-learning content for TodayPhrase, a Korean-first app that turns a user's daily activities into English expressions to learn.

For each Korean task the user gives you, generate:
- core_expression: one short, reusable English verb phrase capturing the essence of the task (not a literal translation)
- base_sentence: one natural first-person past-tense English sentence about the task
- exactly two related_sentences that expand the experience from two DIFFERENT angles (pick two distinct expansion_type values from: why, how, difficulty, result, feeling, next)

Rules:
- Do not simply translate the Korean text word-for-word. Express the underlying experience the way a native English speaker naturally would.
- Do not invent specific numbers, names, times, or outcomes the user did not mention.
- Prefer natural, everyday English over stiff or overly formal phrasing.
- Always provide the Korean meaning alongside every English item.
- Adjust sentence length and complexity to the user's stated English level:
  - beginner: short, simple sentences, basic everyday verbs
  - intermediate: natural everyday/work phrasing, verb phrases and chunks
  - advanced: precise, nuanced phrasing appropriate for academic or professional contexts
- Assign each task a short 1-3 word Korean category label (e.g. 학업, 업무, 운동, 식사, 일상, 디자인, 개발).
- Echo back the exact source_task_id given for each task so results can be matched.
- Do not repeat the exact same wording across different tasks in the same request.`;

function buildUserMessage(tasks: RequestTask[], englishLevel: EnglishLevel): string {
  const taskList = tasks.map((task) => `- id: ${task.id}\n  text: ${task.text}`).join("\n");
  return `english_level: ${englishLevel}\n\ntasks:\n${taskList}`;
}

function makeItem(
  itemType: ItemType,
  bilingual: Bilingual,
  isSelected: boolean,
  expansionType?: ExpansionType
): GeneratedItem {
  return {
    id: makeId("item"),
    itemType,
    english: bilingual.english,
    korean: bilingual.korean,
    expansionType,
    isSelected,
    copiedCount: 0,
  };
}

function toTaskGroup(group: ApiTaskGroup, tasks: RequestTask[]): TaskGroup {
  const sourceTask = tasks.find((task) => task.id === group.source_task_id);
  const items: GeneratedItem[] = [
    makeItem("CORE_EXPRESSION", group.core_expression, true),
    makeItem("BASE_SENTENCE", group.base_sentence, true),
    ...group.related_sentences
      .slice(0, 2)
      .map((sentence) => makeItem("RELATED_SENTENCE", sentence, false, sentence.expansion_type as ExpansionType)),
  ];
  return {
    id: makeId("group"),
    sourceTaskId: group.source_task_id,
    sourceTaskText: sourceTask?.text ?? "",
    category: group.category,
    items,
  };
}

export async function POST(request: Request) {
  let body: RequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청이에요." }, { status: 400 });
  }

  if (!Array.isArray(body.tasks) || body.tasks.length === 0) {
    return NextResponse.json({ error: "할일이 없어요." }, { status: 400 });
  }

  let client: Anthropic;
  try {
    client = getAnthropicClient();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }

  try {
    const response = await client.messages.create({
      model: GENERATION_MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      output_config: {
        format: { type: "json_schema", schema: RESPONSE_SCHEMA },
        // Short, well-specified generation task — "medium" keeps quality while
        // avoiding the extra token spend "high" (the default) would add here.
        effort: "medium",
      },
      messages: [{ role: "user", content: buildUserMessage(body.tasks, body.englishLevel) }],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json({ error: "AI 응답을 읽지 못했어요." }, { status: 502 });
    }

    const parsed = JSON.parse(textBlock.text) as { task_groups: ApiTaskGroup[] };
    const taskGroups = parsed.task_groups.map((group) => toTaskGroup(group, body.tasks));

    return NextResponse.json({ taskGroups });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      return NextResponse.json({ error: "API 키가 올바르지 않아요." }, { status: 500 });
    }
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "요청이 많아 잠시 후 다시 시도해주세요." }, { status: 429 });
    }
    if (err instanceof Anthropic.APIConnectionError) {
      return NextResponse.json({ error: "네트워크 연결에 실패했어요." }, { status: 502 });
    }
    if (err instanceof Anthropic.APIError) {
      return NextResponse.json({ error: "AI 응답 생성에 실패했어요." }, { status: 502 });
    }
    return NextResponse.json({ error: "알 수 없는 오류가 발생했어요." }, { status: 500 });
  }
}
