import { makeId } from "@/lib/id";
import type { EnglishLevel } from "@/types/user";
import type { EntryTask } from "@/types/entry";
import type { TaskGroup } from "@/types/task-group";
import type { ExpansionType, GeneratedItem, ItemType } from "@/types/generated-item";

interface Bilingual {
  english: string;
  korean: string;
}

interface RelatedSentence extends Bilingual {
  expansionType: ExpansionType;
}

interface LevelContent {
  core: Bilingual;
  base: Bilingual;
  related: [RelatedSentence, RelatedSentence];
  chunks: [Bilingual, Bilingual];
}

interface TaskTemplate {
  category: string;
  beginner: LevelContent;
  intermediate: LevelContent;
  advanced: LevelContent;
}

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, "");
}

const EXACT_TEMPLATES: Record<string, TaskTemplate> = {
  교수님피드백반영: {
    category: "학업",
    beginner: {
      core: { english: "use feedback", korean: "피드백을 사용하다" },
      base: {
        english: "I used my professor's feedback.",
        korean: "교수님의 피드백을 사용했다.",
      },
      related: [
        {
          english: "I fixed some parts based on the feedback.",
          korean: "피드백을 바탕으로 몇 부분을 고쳤다.",
          expansionType: "how",
        },
        {
          english: "The feedback helped me understand what to do next.",
          korean: "그 피드백은 다음에 무엇을 해야 할지 이해하는 데 도움이 됐다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "based on the feedback", korean: "피드백을 바탕으로" },
        { english: "fix a part", korean: "부분을 고치다" },
      ],
    },
    intermediate: {
      core: { english: "incorporate feedback", korean: "피드백을 반영하다" },
      base: {
        english: "I incorporated my professor's feedback into my thesis.",
        korean: "교수님의 피드백을 논문에 반영했다.",
      },
      related: [
        {
          english: "I made several revisions based on the feedback I received.",
          korean: "받은 피드백을 바탕으로 여러 부분을 수정했다.",
          expansionType: "how",
        },
        {
          english: "The feedback helped me clarify the direction of my research.",
          korean: "그 피드백은 연구 방향을 명확히 하는 데 도움이 됐다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "based on the feedback", korean: "피드백을 바탕으로" },
        { english: "make revisions", korean: "수정하다" },
      ],
    },
    advanced: {
      core: {
        english: "incorporate feedback into the work",
        korean: "작업에 피드백을 반영하다",
      },
      base: {
        english:
          "I carefully incorporated my professor's feedback to strengthen the overall argument of my thesis.",
        korean: "논문 전체 논지를 강화하기 위해 교수님의 피드백을 세심하게 반영했다.",
      },
      related: [
        {
          english:
            "I restructured several sections to more directly address the concerns raised in the feedback.",
          korean: "피드백에서 제기된 우려를 더 직접적으로 다루기 위해 여러 섹션을 재구성했다.",
          expansionType: "how",
        },
        {
          english:
            "Incorporating that feedback ultimately sharpened the focus of my research question.",
          korean: "그 피드백을 반영한 것은 결국 연구 질문의 초점을 더 명확하게 만들었다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "address the concerns raised in", korean: "~에서 제기된 우려를 다루다" },
        { english: "strengthen the overall argument", korean: "전체 논지를 강화하다" },
      ],
    },
  },
  발표자료수정: {
    category: "업무",
    beginner: {
      core: { english: "update the slides", korean: "슬라이드를 업데이트하다" },
      base: {
        english: "I updated my presentation.",
        korean: "발표 자료를 업데이트했다.",
      },
      related: [
        {
          english: "I made the slides simpler.",
          korean: "슬라이드를 더 간단하게 만들었다.",
          expansionType: "why",
        },
        {
          english: "I practiced my presentation again.",
          korean: "발표를 다시 연습했다.",
          expansionType: "next",
        },
      ],
      chunks: [
        { english: "make something simpler", korean: "더 간단하게 만들다" },
        { english: "practice a presentation", korean: "발표를 연습하다" },
      ],
    },
    intermediate: {
      core: {
        english: "revise presentation slides",
        korean: "발표 슬라이드를 수정하다",
      },
      base: {
        english: "I revised my presentation slides.",
        korean: "발표 슬라이드를 수정했다.",
      },
      related: [
        {
          english: "I simplified the slides to make the main message easier to understand.",
          korean: "핵심 메시지를 쉽게 이해할 수 있도록 슬라이드를 단순화했다.",
          expansionType: "why",
        },
        {
          english: "I also practiced explaining the key points more clearly.",
          korean: "핵심 내용을 더 명확하게 설명하는 연습도 했다.",
          expansionType: "next",
        },
      ],
      chunks: [
        { english: "make something easier to understand", korean: "무언가를 이해하기 쉽게 만들다" },
        { english: "explain the key points clearly", korean: "핵심 내용을 명확하게 설명하다" },
      ],
    },
    advanced: {
      core: { english: "refine the presentation", korean: "발표 자료를 다듬다" },
      base: {
        english: "I refined the presentation to make the key message clearer.",
        korean: "핵심 메시지를 더 명확하게 전달하기 위해 발표 자료를 다듬었다.",
      },
      related: [
        {
          english:
            "I streamlined the slides so the audience could follow the logic without extra explanation.",
          korean: "청중이 추가 설명 없이도 논리를 따라올 수 있도록 슬라이드를 정리했다.",
          expansionType: "why",
        },
        {
          english:
            "I also rehearsed the delivery to make the key points land more naturally.",
          korean: "핵심 내용이 더 자연스럽게 전달되도록 발표 전달 방식도 연습했다.",
          expansionType: "next",
        },
      ],
      chunks: [
        { english: "streamline something", korean: "~을 간결하게 정리하다" },
        { english: "make a point land", korean: "내용을 효과적으로 전달하다" },
      ],
    },
  },
  친구생일선물고르기: {
    category: "일상",
    beginner: {
      core: { english: "choose a gift", korean: "선물을 고르다" },
      base: {
        english: "I chose a birthday gift for my friend.",
        korean: "친구 생일 선물을 골랐다.",
      },
      related: [
        {
          english: "I looked at a few options first.",
          korean: "먼저 몇 가지를 살펴봤다.",
          expansionType: "how",
        },
        {
          english: "I felt excited to give it to her.",
          korean: "그녀에게 줄 생각에 설렜다.",
          expansionType: "feeling",
        },
      ],
      chunks: [
        { english: "look at options", korean: "옵션을 살펴보다" },
        { english: "give a gift to someone", korean: "누군가에게 선물을 주다" },
      ],
    },
    intermediate: {
      core: { english: "pick out a birthday gift", korean: "생일 선물을 고르다" },
      base: {
        english: "I picked out a birthday gift for my friend.",
        korean: "친구를 위해 생일 선물을 골랐다.",
      },
      related: [
        {
          english: "I compared a few options before deciding.",
          korean: "결정하기 전에 몇 가지 옵션을 비교해봤다.",
          expansionType: "how",
        },
        {
          english: "I felt happy imagining how she would react.",
          korean: "그녀가 어떻게 반응할지 상상하니 기분이 좋았다.",
          expansionType: "feeling",
        },
      ],
      chunks: [
        { english: "compare a few options", korean: "몇 가지 옵션을 비교하다" },
        { english: "imagine how someone would react", korean: "누군가 어떻게 반응할지 상상하다" },
      ],
    },
    advanced: {
      core: { english: "pick out the perfect gift", korean: "딱 맞는 선물을 고르다" },
      base: {
        english: "I spent some time picking out the perfect birthday gift for my friend.",
        korean: "친구에게 꼭 맞는 생일 선물을 고르는 데 시간을 들였다.",
      },
      related: [
        {
          english:
            "I weighed a few options before settling on something she'd genuinely enjoy.",
          korean: "그녀가 정말 좋아할 만한 것을 고르기 위해 몇 가지 옵션을 저울질했다.",
          expansionType: "how",
        },
        {
          english: "Picturing her reaction made the search feel worthwhile.",
          korean: "그녀의 반응을 상상하니 그 과정이 보람 있게 느껴졌다.",
          expansionType: "feeling",
        },
      ],
      chunks: [
        { english: "weigh a few options", korean: "몇 가지 옵션을 저울질하다" },
        { english: "settle on something", korean: "~로 결정하다" },
      ],
    },
  },
  포트폴리오문제정의수정: {
    category: "디자인",
    beginner: {
      core: { english: "fix the problem statement", korean: "문제 정의를 고치다" },
      base: {
        english: "I fixed the problem statement in my portfolio.",
        korean: "포트폴리오의 문제 정의를 고쳤다.",
      },
      related: [
        {
          english: "I wanted it to make more sense.",
          korean: "더 말이 되게 만들고 싶었다.",
          expansionType: "why",
        },
        {
          english: "Now it's easier to understand.",
          korean: "이제 이해하기가 더 쉬워졌다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "make sense", korean: "말이 되다" },
        { english: "easy to understand", korean: "이해하기 쉬운" },
      ],
    },
    intermediate: {
      core: { english: "revise the problem statement", korean: "문제 정의를 수정하다" },
      base: {
        english: "I revised the problem statement in my portfolio.",
        korean: "포트폴리오의 문제 정의를 수정했다.",
      },
      related: [
        {
          english: "I wanted the problem to feel more grounded in real user needs.",
          korean: "문제가 실제 사용자 니즈에 더 근거하도록 만들고 싶었다.",
          expansionType: "why",
        },
        {
          english: "The revised statement made the rest of the case study easier to follow.",
          korean: "수정된 문제 정의 덕분에 나머지 사례 연구를 따라가기가 더 쉬워졌다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "be grounded in", korean: "~에 근거하다" },
        { english: "easier to follow", korean: "따라가기 쉬운" },
      ],
    },
    advanced: {
      core: { english: "reframe the problem statement", korean: "문제 정의를 재구성하다" },
      base: {
        english: "I reframed the problem statement to better reflect real user needs.",
        korean: "실제 사용자 니즈를 더 잘 반영하도록 문제 정의를 재구성했다.",
      },
      related: [
        {
          english:
            "The original framing felt too broad to guide meaningful design decisions.",
          korean: "기존 문제 정의는 의미 있는 디자인 결정을 이끌기에는 너무 포괄적으로 느껴졌다.",
          expansionType: "why",
        },
        {
          english: "The sharper framing made the rest of the case study feel more coherent.",
          korean: "더 날카로운 문제 정의 덕분에 나머지 사례 연구가 더 일관성 있게 느껴졌다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "reflect real user needs", korean: "실제 사용자 니즈를 반영하다" },
        { english: "guide design decisions", korean: "디자인 결정을 이끌다" },
      ],
    },
  },
  유저인터뷰결과정리: {
    category: "리서치",
    beginner: {
      core: { english: "sort out the interview notes", korean: "인터뷰 내용을 정리하다" },
      base: {
        english: "I sorted out the notes from the user interviews.",
        korean: "유저 인터뷰 내용을 정리했다.",
      },
      related: [
        {
          english: "I put similar answers together.",
          korean: "비슷한 답변끼리 모았다.",
          expansionType: "how",
        },
        {
          english: "I will share this with my team tomorrow.",
          korean: "내일 팀에 공유할 것이다.",
          expansionType: "next",
        },
      ],
      chunks: [
        { english: "put things together", korean: "함께 모으다" },
        { english: "share something with the team", korean: "팀에 공유하다" },
      ],
    },
    intermediate: {
      core: { english: "organize interview findings", korean: "인터뷰 결과를 정리하다" },
      base: {
        english: "I organized the findings from the user interviews.",
        korean: "유저 인터뷰 결과를 정리했다.",
      },
      related: [
        {
          english: "I grouped the responses into a few common themes.",
          korean: "응답들을 몇 가지 공통 주제로 묶었다.",
          expansionType: "how",
        },
        {
          english: "I plan to share these insights with the team tomorrow.",
          korean: "내일 이 인사이트를 팀과 공유할 계획이다.",
          expansionType: "next",
        },
      ],
      chunks: [
        { english: "group something into themes", korean: "~을 주제별로 묶다" },
        { english: "share insights with the team", korean: "팀과 인사이트를 공유하다" },
      ],
    },
    advanced: {
      core: { english: "synthesize interview findings", korean: "인터뷰 결과를 종합하다" },
      base: {
        english:
          "I synthesized the findings from the user interviews into a few clear themes.",
        korean: "유저 인터뷰 결과를 몇 가지 명확한 주제로 종합했다.",
      },
      related: [
        {
          english:
            "I cross-referenced responses across participants to spot recurring pain points.",
          korean: "참가자 간 응답을 교차 비교해 반복되는 페인 포인트를 찾아냈다.",
          expansionType: "how",
        },
        {
          english: "I'll walk the team through these insights tomorrow to align on next steps.",
          korean: "내일 팀과 이 인사이트를 함께 살펴보며 다음 단계를 정할 것이다.",
          expansionType: "next",
        },
      ],
      chunks: [
        { english: "cross-reference responses", korean: "응답을 교차 비교하다" },
        { english: "align on next steps", korean: "다음 단계에 대해 합의하다" },
      ],
    },
  },
  코치피드백반영: {
    category: "성장",
    beginner: {
      core: { english: "use the coach's advice", korean: "코치의 조언을 사용하다" },
      base: {
        english: "I used my coach's advice.",
        korean: "코치의 조언을 사용했다.",
      },
      related: [
        {
          english: "I changed one small habit.",
          korean: "작은 습관 하나를 바꿨다.",
          expansionType: "how",
        },
        {
          english: "It already feels a little different.",
          korean: "벌써 조금 다르게 느껴진다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "change a habit", korean: "습관을 바꾸다" },
        { english: "feel different", korean: "다르게 느끼다" },
      ],
    },
    intermediate: {
      core: { english: "apply the coach's feedback", korean: "코치의 피드백을 적용하다" },
      base: {
        english: "I applied my coach's feedback to my routine.",
        korean: "코치의 피드백을 루틴에 적용했다.",
      },
      related: [
        {
          english: "I adjusted a few habits based on what he suggested.",
          korean: "그가 제안한 내용을 바탕으로 몇 가지 습관을 조정했다.",
          expansionType: "how",
        },
        {
          english: "I already feel a small difference.",
          korean: "벌써 작은 차이를 느끼고 있다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "adjust a habit", korean: "습관을 조정하다" },
        { english: "feel a difference", korean: "차이를 느끼다" },
      ],
    },
    advanced: {
      core: { english: "incorporate the coach's feedback", korean: "코치의 피드백을 반영하다" },
      base: {
        english: "I incorporated my coach's feedback into my training routine.",
        korean: "코치의 피드백을 훈련 루틴에 반영했다.",
      },
      related: [
        {
          english: "I fine-tuned a few habits based on the specific points he raised.",
          korean: "그가 짚어준 구체적인 부분을 바탕으로 몇 가지 습관을 미세 조정했다.",
          expansionType: "how",
        },
        {
          english: "I can already notice a subtle but real improvement.",
          korean: "벌써 미묘하지만 실질적인 개선을 느낄 수 있다.",
          expansionType: "result",
        },
      ],
      chunks: [
        { english: "fine-tune a habit", korean: "습관을 미세 조정하다" },
        { english: "notice a subtle improvement", korean: "미묘한 개선을 느끼다" },
      ],
    },
  },
};

interface CategoryTemplate {
  category: string;
  keywords: string[];
  beginner: Pick<LevelContent, "core" | "base">;
  intermediate: Pick<LevelContent, "core" | "base">;
  advanced: Pick<LevelContent, "core" | "base">;
  related: [RelatedSentence, RelatedSentence];
  chunks: [Bilingual, Bilingual];
}

const CATEGORY_TEMPLATES: CategoryTemplate[] = [
  {
    category: "피드백",
    keywords: ["피드백", "리뷰", "코멘트", "검토"],
    beginner: {
      core: { english: "use the feedback", korean: "피드백을 사용하다" },
      base: {
        english: "I used the feedback I got today.",
        korean: "오늘 받은 피드백을 사용했다.",
      },
    },
    intermediate: {
      core: { english: "reflect on the feedback", korean: "피드백을 반영하다" },
      base: {
        english: "I reflected on the feedback I received today.",
        korean: "오늘 받은 피드백을 반영했다.",
      },
    },
    advanced: {
      core: { english: "internalize the feedback", korean: "피드백을 소화하다" },
      base: {
        english:
          "I took time to internalize the feedback and think about how to apply it.",
        korean: "피드백을 충분히 소화하고 어떻게 적용할지 고민하는 시간을 가졌다.",
      },
    },
    related: [
      {
        english: "I focused on the points that came up most often.",
        korean: "가장 자주 나온 지적 사항에 집중했다.",
        expansionType: "how",
      },
      {
        english: "It gave me a clearer sense of what to improve next.",
        korean: "다음에 무엇을 개선해야 할지 더 명확해졌다.",
        expansionType: "result",
      },
    ],
    chunks: [
      { english: "reflect on feedback", korean: "피드백을 반영하다" },
      { english: "a clearer sense of", korean: "~에 대한 더 명확한 감각" },
    ],
  },
  {
    category: "발표",
    keywords: ["발표", "슬라이드", "presentation"],
    beginner: {
      core: { english: "prepare the slides", korean: "슬라이드를 준비하다" },
      base: {
        english: "I prepared my presentation slides.",
        korean: "발표 슬라이드를 준비했다.",
      },
    },
    intermediate: {
      core: { english: "put together the presentation", korean: "발표 자료를 준비하다" },
      base: {
        english: "I worked on my presentation materials today.",
        korean: "오늘 발표 자료를 준비했다.",
      },
    },
    advanced: {
      core: { english: "polish the presentation", korean: "발표 자료를 다듬다" },
      base: {
        english:
          "I polished my presentation materials so the core message would land more clearly.",
        korean: "핵심 메시지가 더 명확하게 전달되도록 발표 자료를 다듬었다.",
      },
    },
    related: [
      {
        english: "I wanted the message to come across more clearly.",
        korean: "메시지가 더 명확하게 전달되길 원했다.",
        expansionType: "why",
      },
      {
        english: "I'll do a run-through before the actual presentation.",
        korean: "실제 발표 전에 리허설을 할 예정이다.",
        expansionType: "next",
      },
    ],
    chunks: [
      { english: "come across clearly", korean: "명확하게 전달되다" },
      { english: "do a run-through", korean: "리허설을 하다" },
    ],
  },
  {
    category: "회의",
    keywords: ["회의", "미팅", "스탠드업", "논의", "meeting"],
    beginner: {
      core: { english: "join the meeting", korean: "회의에 참여하다" },
      base: {
        english: "I joined a meeting today.",
        korean: "오늘 회의에 참여했다.",
      },
    },
    intermediate: {
      core: { english: "sit in on the meeting", korean: "회의에 참석하다" },
      base: {
        english: "I sat in on a meeting today.",
        korean: "오늘 회의에 참석했다.",
      },
    },
    advanced: {
      core: { english: "weigh in during the meeting", korean: "회의에서 의견을 제시하다" },
      base: {
        english: "I weighed in on a few key decisions during the meeting.",
        korean: "회의에서 몇 가지 주요 결정에 대해 의견을 제시했다.",
      },
    },
    related: [
      {
        english: "I took notes on the key decisions.",
        korean: "주요 결정 사항을 메모했다.",
        expansionType: "how",
      },
      {
        english: "I'll follow up on a couple of action items.",
        korean: "몇 가지 액션 아이템을 후속 처리할 것이다.",
        expansionType: "next",
      },
    ],
    chunks: [
      { english: "take notes on", korean: "~에 대해 메모하다" },
      { english: "follow up on", korean: "~을 후속 처리하다" },
    ],
  },
  {
    category: "디자인",
    keywords: ["디자인", "포트폴리오", "와이어프레임", "UX", "UI", "시안"],
    beginner: {
      core: { english: "work on the design", korean: "디자인 작업을 하다" },
      base: {
        english: "I worked on the design a bit today.",
        korean: "오늘 디자인 작업을 조금 했다.",
      },
    },
    intermediate: {
      core: { english: "work through the design", korean: "디자인을 진행하다" },
      base: {
        english: "I worked through part of the design today.",
        korean: "오늘 디자인의 일부를 진행했다.",
      },
    },
    advanced: {
      core: { english: "iterate on the design", korean: "디자인을 반복적으로 개선하다" },
      base: {
        english: "I iterated on the design to make the layout feel more intuitive.",
        korean: "레이아웃이 더 직관적으로 느껴지도록 디자인을 반복적으로 개선했다.",
      },
    },
    related: [
      {
        english: "I wanted the layout to feel more intuitive.",
        korean: "레이아웃이 더 직관적으로 느껴지길 원했다.",
        expansionType: "why",
      },
      {
        english: "It's starting to come together nicely.",
        korean: "조금씩 그럴듯하게 완성되어가고 있다.",
        expansionType: "result",
      },
    ],
    chunks: [
      { english: "feel intuitive", korean: "직관적으로 느껴지다" },
      { english: "come together", korean: "완성되어가다" },
    ],
  },
  {
    category: "개발",
    keywords: ["코드", "개발", "버그", "배포", "리팩터", "기능"],
    beginner: {
      core: { english: "write some code", korean: "코드를 작성하다" },
      base: {
        english: "I wrote some code today.",
        korean: "오늘 코드를 좀 작성했다.",
      },
    },
    intermediate: {
      core: { english: "work on the code", korean: "코드 작업을 하다" },
      base: {
        english: "I worked on some code today.",
        korean: "오늘 코드 작업을 했다.",
      },
    },
    advanced: {
      core: { english: "debug a tricky issue", korean: "까다로운 문제를 디버깅하다" },
      base: {
        english: "I debugged a tricky issue that took longer than expected to trace.",
        korean: "예상보다 원인을 찾기 오래 걸린 까다로운 문제를 디버깅했다.",
      },
    },
    related: [
      {
        english: "One part took longer than expected to figure out.",
        korean: "한 부분을 해결하는 데 예상보다 오래 걸렸다.",
        expansionType: "difficulty",
      },
      {
        english: "I eventually got it working the way I wanted.",
        korean: "결국 원하는 대로 동작하게 만들었다.",
        expansionType: "result",
      },
    ],
    chunks: [
      { english: "take longer than expected", korean: "예상보다 오래 걸리다" },
      { english: "get something working", korean: "~이 작동하게 만들다" },
    ],
  },
  {
    category: "학업",
    keywords: ["공부", "과제", "논문", "시험", "강의", "스터디"],
    beginner: {
      core: { english: "study for a while", korean: "잠깐 공부하다" },
      base: {
        english: "I studied for a while today.",
        korean: "오늘 잠깐 공부했다.",
      },
    },
    intermediate: {
      core: { english: "get through some studying", korean: "공부를 하다" },
      base: {
        english: "I got through some studying today.",
        korean: "오늘 공부를 좀 했다.",
      },
    },
    advanced: {
      core: { english: "work through difficult material", korean: "어려운 내용을 공부하다" },
      base: {
        english: "I worked through some material that was harder to follow than I expected.",
        korean: "예상보다 이해하기 어려운 내용을 공부했다.",
      },
    },
    related: [
      {
        english: "A few parts were harder to follow than I expected.",
        korean: "몇 부분은 예상보다 이해하기 어려웠다.",
        expansionType: "difficulty",
      },
      {
        english: "I'll go over the same material again tomorrow.",
        korean: "내일 같은 내용을 다시 복습할 것이다.",
        expansionType: "next",
      },
    ],
    chunks: [
      { english: "harder to follow than expected", korean: "예상보다 이해하기 어려운" },
      { english: "go over material", korean: "내용을 복습하다" },
    ],
  },
  {
    category: "일상",
    keywords: ["선물", "생일", "약속", "친구", "가족", "저녁", "여행"],
    beginner: {
      core: { english: "handle something personal", korean: "개인적인 일을 하다" },
      base: {
        english: "I handled something personal today.",
        korean: "오늘 개인적인 일을 했다.",
      },
    },
    intermediate: {
      core: { english: "take care of something personal", korean: "개인적인 일을 처리하다" },
      base: {
        english: "I took care of something personal today.",
        korean: "오늘 개인적인 일을 처리했다.",
      },
    },
    advanced: {
      core: { english: "take care of a personal matter", korean: "개인적인 일을 마무리하다" },
      base: {
        english: "I took care of a personal matter I'd been putting off.",
        korean: "미뤄두었던 개인적인 일을 마무리했다.",
      },
    },
    related: [
      {
        english: "It felt good to finally get it done.",
        korean: "드디어 끝내니 기분이 좋았다.",
        expansionType: "feeling",
      },
      {
        english: "I'm looking forward to what comes next.",
        korean: "다음에 있을 일이 기대된다.",
        expansionType: "next",
      },
    ],
    chunks: [
      { english: "get something done", korean: "일을 끝내다" },
      { english: "look forward to", korean: "~을 기대하다" },
    ],
  },
  {
    category: "운동",
    keywords: [
      "운동",
      "헬스",
      "필라테스",
      "요가",
      "러닝",
      "조깅",
      "수영",
      "스트레칭",
      "홈트",
      "헬스장",
      "등산",
      "축구",
      "농구",
      "클라이밍",
    ],
    beginner: {
      core: { english: "work out", korean: "운동하다" },
      base: {
        english: "I worked out today.",
        korean: "오늘 운동을 했다.",
      },
    },
    intermediate: {
      core: { english: "get some exercise", korean: "운동을 하다" },
      base: {
        english: "I got some exercise today.",
        korean: "오늘 운동을 좀 했다.",
      },
    },
    advanced: {
      core: { english: "stick to my workout routine", korean: "운동 루틴을 지키다" },
      base: {
        english: "I stuck to my workout routine even though I didn't feel like it.",
        korean: "하기 싫었지만 운동 루틴을 지켰다.",
      },
    },
    related: [
      {
        english: "I felt a bit sore afterward, but it was worth it.",
        korean: "끝나고 나서 좀 뻐근했지만 그만한 가치가 있었다.",
        expansionType: "feeling",
      },
      {
        english: "I'm trying to make this a regular habit.",
        korean: "이걸 꾸준한 습관으로 만들려고 하고 있다.",
        expansionType: "next",
      },
    ],
    chunks: [
      { english: "make something a habit", korean: "~을 습관으로 만들다" },
      { english: "feel sore", korean: "뻐근하다" },
    ],
  },
];

const GENERIC_TEMPLATE: CategoryTemplate = {
  category: "일반",
  keywords: [],
  beginner: {
    core: { english: "do today's task", korean: "오늘 할 일을 하다" },
    base: { english: "I did today's task.", korean: "오늘 할 일을 했다." },
  },
  intermediate: {
    core: { english: "get through today's task", korean: "오늘의 일을 처리하다" },
    base: { english: "I got through today's task.", korean: "오늘의 일을 처리했다." },
  },
  advanced: {
    core: {
      english: "make progress on today's task",
      korean: "오늘의 일에서 진전을 이루다",
    },
    base: {
      english: "I made meaningful progress on today's task.",
      korean: "오늘의 일에서 의미 있는 진전을 이루었다.",
    },
  },
  related: [
    {
      english: "I broke it down into smaller steps.",
      korean: "더 작은 단계로 나누어 진행했다.",
      expansionType: "how",
    },
    {
      english: "I made steady progress on it.",
      korean: "꾸준히 진전을 이뤘다.",
      expansionType: "result",
    },
  ],
  chunks: [
    { english: "break something down", korean: "~을 세분화하다" },
    { english: "make steady progress", korean: "꾸준히 진전을 이루다" },
  ],
};

function matchCategoryTemplate(taskText: string): CategoryTemplate {
  const found = CATEGORY_TEMPLATES.find((template) =>
    template.keywords.some((keyword) => taskText.includes(keyword))
  );
  return found ?? GENERIC_TEMPLATE;
}

function resolveContent(taskText: string, level: EnglishLevel): { category: string; content: LevelContent } {
  const exact = EXACT_TEMPLATES[normalize(taskText)];
  if (exact) {
    return { category: exact.category, content: exact[level] };
  }
  const template = matchCategoryTemplate(taskText);
  return {
    category: template.category,
    content: {
      core: template[level].core,
      base: template[level].base,
      related: template.related,
      chunks: template.chunks,
    },
  };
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

export function generateSingleTaskGroup(task: EntryTask, level: EnglishLevel): TaskGroup {
  const { category, content } = resolveContent(task.text, level);
  return {
    id: makeId("group"),
    sourceTaskId: task.id,
    sourceTaskText: task.text,
    category,
    items: [
      makeItem("CORE_EXPRESSION", content.core, true),
      makeItem("BASE_SENTENCE", content.base, true),
      makeItem("RELATED_SENTENCE", content.related[0], false, content.related[0].expansionType),
      makeItem("RELATED_SENTENCE", content.related[1], false, content.related[1].expansionType),
      makeItem("REUSABLE_CHUNK", content.chunks[0], false),
      makeItem("REUSABLE_CHUNK", content.chunks[1], false),
    ],
  };
}

export function generateTaskGroups(tasks: EntryTask[], level: EnglishLevel): TaskGroup[] {
  return tasks.map((task) => generateSingleTaskGroup(task, level));
}

export const LEVEL_CYCLE: EnglishLevel[] = ["beginner", "intermediate", "advanced"];

export function nextLevel(current: EnglishLevel): EnglishLevel {
  const index = LEVEL_CYCLE.indexOf(current);
  return LEVEL_CYCLE[(index + 1) % LEVEL_CYCLE.length];
}
