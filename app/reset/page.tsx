"use client";

import { useEffect } from "react";

// 개발/테스트용: 저장된 데이터를 모두 지우고 첫 화면부터 시작합니다.
export default function ResetPage() {
  useEffect(() => {
    window.localStorage.removeItem("today-phrase:v1");
    // 스토어가 완전히 새로 하이드레이션되도록 전체 리로드로 이동
    window.location.replace("/");
  }, []);

  return (
    <div className="flex flex-1 items-center justify-center">
      <p className="text-sm text-muted-foreground">데이터를 초기화하는 중...</p>
    </div>
  );
}
