const SAMPLE_EXTRACTIONS = [
  ["포트폴리오 문제정의 수정", "코치 피드백 반영", "유저 인터뷰 결과 정리"],
  ["발표 자료 정리", "교수님 피드백 반영", "팀 회의 참석"],
  ["코드 리뷰 반영", "버그 수정", "배포 준비"],
];

export interface ExtractionResult {
  detectedTasks: string[];
  confidence: "high" | "low";
}

export function extractTasksFromImage(seed: number): ExtractionResult {
  const sample = SAMPLE_EXTRACTIONS[seed % SAMPLE_EXTRACTIONS.length];
  return {
    detectedTasks: sample,
    confidence: "high",
  };
}
