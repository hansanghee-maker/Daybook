"use client";

import { useCallback, useRef, useState, type ClipboardEvent, type DragEvent } from "react";
import Image from "next/image";
import { ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

interface ScreenshotUploaderProps {
  previewUrl: string | null;
  onSelect: (file: File) => void;
  onClear: () => void;
  error?: string | null;
}

export function ScreenshotUploader({ previewUrl, onSelect, onClear, error }: ScreenshotUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File | undefined | null) => {
      if (!file) return;
      onSelect(file);
    },
    [onSelect]
  );

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const item = Array.from(event.clipboardData.items).find((entry) => entry.type.startsWith("image/"));
    if (item) {
      handleFile(item.getAsFile());
    }
  }

  if (previewUrl) {
    return (
      <div className="flex flex-col gap-3">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-zinc-50">
          <Image
            src={previewUrl}
            alt="업로드한 스크린샷"
            width={480}
            height={480}
            unoptimized
            className="h-64 w-full object-cover"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-border py-2.5 text-sm font-medium text-foreground hover:bg-zinc-50"
          >
            <RotateCcw className="size-4" />
            다시 선택
          </button>
          <button
            type="button"
            onClick={onClear}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-border py-2.5 text-sm font-medium text-muted-foreground hover:bg-zinc-50"
          >
            <Trash2 className="size-4" />
            삭제
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        tabIndex={0}
        onPaste={handlePaste}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-colors",
          isDragging ? "border-black/40 bg-zinc-50" : "border-border bg-zinc-50/40"
        )}
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-white shadow-sm">
          <ImagePlus className="size-5 text-muted-foreground" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground">
            이미지를 선택하거나 끌어다 놓으세요
          </p>
          <p className="text-xs text-muted-foreground">
            클립보드에서 붙여넣기도 가능해요 · PNG, JPG, WEBP · 최대 10MB
          </p>
        </div>
      </div>
      {error ? <p className="px-1 text-xs text-red-500">{error}</p> : null}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
    </div>
  );
}

export function isAcceptedImageType(file: File): boolean {
  return ACCEPTED_TYPES.includes(file.type);
}

export function isWithinSizeLimit(file: File): boolean {
  return file.size <= MAX_SIZE_BYTES;
}
