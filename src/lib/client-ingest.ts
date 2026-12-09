import {
  ExtractedChapter,
  StudyMaterialKind,
  StudyNotebook,
} from "@/types/luminote";
import { appendProcessingHistory } from "@/lib/storage";
import { uid } from "@/lib/utils";

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;
const VALID_EXT =
  /\.(pdf|docx|pptx|txt|md|csv|png|jpe?g|webp|mp3|wav|m4a|webm)$/i;
const MAX_FILE_BYTES = 15 * 1024 * 1024;

export function validateUploadFiles(files: File[]): string | null {
  for (const f of files) {
    if (!VALID_EXT.test(f.name)) {
      return `Định dạng "${f.name}" không hợp lệ. Chỉ chấp nhận PDF, Word (.docx), PowerPoint (.pptx), TXT và Hình ảnh/Ghi âm.`;
    }
    if (f.size > MAX_FILE_BYTES) {
      return `Tệp "${f.name}" (${(f.size / (1024 * 1024)).toFixed(1)}MB) vượt quá giới hạn 15MB.`;
    }
  }
  return null;
}

async function compressImageIfNeeded(file: File): Promise<File> {
  if (!IMAGE_EXT.test(file.name) && !file.type.startsWith("image/")) {
    return file;
  }
  if (file.size <= 900 * 1024) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1800;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const newName = file.name.replace(/\.\w+$/, ".jpg");
          resolve(new File([blob], newName, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.86
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export interface ExtractedSourceBundle {
  combinedTitle: string;
  combinedText: string;
  primarySourceType: StudyNotebook["sourceType"];
  chapters: ExtractedChapter[];
}

export async function extractSourcesWithChapters(params: {
  files: File[];
  pastedText?: string;
  youtubeUrl?: string;
  title?: string;
  customApiKey?: string;
  onProgress?: (statusText: string) => void;
}): Promise<ExtractedSourceBundle> {
  const { files, pastedText, youtubeUrl, title, customApiKey, onProgress } =
    params;

  if (files.length > 0) {
    const validationErr = validateUploadFiles(files);
    if (validationErr) {
      throw new Error(validationErr);
    }
  }

  const headers: Record<string, string> = {};
  if (customApiKey?.trim()) {
    headers["x-gemini-api-key"] = customApiKey.trim();
  }

  const extractedParts: {
    label: string;
    text: string;
    sourceType: StudyNotebook["sourceType"];
    chapters: ExtractedChapter[];
  }[] = [];

  if (files.length > 0) {
    let completed = 0;
    const concurrency = 3;

    for (let i = 0; i < files.length; i += concurrency) {
      const batch = files.slice(i, i + concurrency);
      const results = await Promise.all(
        batch.map(async (rawFile) => {
          onProgress?.(`Đang kiểm tra & đọc tệp "${rawFile.name}"...`);
          const prepared = await compressImageIfNeeded(rawFile);
          const fd = new FormData();
          fd.append("file", prepared);

          const res = await fetch("/api/extract", {
            method: "POST",
            headers,
            body: fd,
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(
              `Lỗi đọc "${rawFile.name}": ${data.error || "Không thể trích xuất"}`
            );
          }

          completed += 1;
          onProgress?.(
            `Đã trích xuất ${completed}/${files.length} tệp (${rawFile.name})...`
          );

          return {
            label: rawFile.name,
            text: String(data.text || "").trim(),
            sourceType: (data.sourceType || "txt") as StudyNotebook["sourceType"],
            chapters: Array.isArray(data.chapters)
              ? (data.chapters as ExtractedChapter[])
              : [],
          };
        })
      );
      extractedParts.push(...results);
    }
  }

  if (youtubeUrl?.trim()) {
    onProgress?.("Đang lấy phụ đề từ video bài giảng YouTube...");
    const fd = new FormData();
    fd.append("youtubeUrl", youtubeUrl.trim());
    const res = await fetch("/api/extract", {
      method: "POST",
      headers,
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Không thể lấy phụ đề YouTube.");
    }
    extractedParts.push({
      label: data.fileName || "YouTube",
      text: String(data.text || "").trim(),
      sourceType: "txt",
      chapters: Array.isArray(data.chapters) ? data.chapters : [],
    });
  }

  if (pastedText?.trim()) {
    const clean = pastedText.trim();
    extractedParts.push({
      label: title?.trim() || "Ghi chú văn bản",
      text: clean,
      sourceType: "paste",
      chapters: [
        {
          id: uid("ch"),
          title: title?.trim() || "Nội dung văn bản dán trực tiếp",
          preview: clean.slice(0, 180),
          charCount: clean.length,
        },
      ],
    });
  }

  const validParts = extractedParts.filter((p) => p.text.length > 0);
  if (validParts.length === 0) {
    throw new Error(
      "Không trích xuất được văn bản từ tài liệu đã chọn. Vui lòng thử lại với tệp rõ nét hơn."
    );
  }

  const combinedText =
    validParts.length === 1
      ? validParts[0].text
      : validParts
          .map(
            (part, idx) =>
              `=== [Nguồn ${idx + 1}: ${part.label}] ===\n${part.text}`
          )
          .join("\n\n");

  const combinedTitle =
    title?.trim() ||
    (validParts.length === 1
      ? validParts[0].label
      : `${validParts[0].label} (+${validParts.length - 1} tài liệu khác)`);

  const mergedChapters = validParts.flatMap((part, pIdx) =>
    part.chapters.length > 0
      ? part.chapters.map((ch, cIdx) => ({
          ...ch,
          id: `ch_${pIdx + 1}_${cIdx + 1}`,
          title:
            validParts.length > 1 ? `[${part.label}] ${ch.title}` : ch.title,
        }))
      : [
          {
            id: `ch_${pIdx + 1}_1`,
            title: part.label,
            preview: part.text.slice(0, 180),
            charCount: part.text.length,
          },
        ]
  );

  return {
    combinedTitle,
    combinedText,
    primarySourceType: validParts[0].sourceType,
    chapters: mergedChapters,
  };
}

export async function generateFromExtractedBundle(params: {
  bundle: ExtractedSourceBundle;
  enrichmentEnabled: boolean;
  selectedOutputs: StudyMaterialKind[];
  customApiKey?: string;
  onProgress?: (statusText: string) => void;
}): Promise<StudyNotebook> {
  const {
    bundle,
    enrichmentEnabled,
    selectedOutputs,
    customApiKey,
    onProgress,
  } = params;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (customApiKey?.trim()) {
    headers["x-gemini-api-key"] = customApiKey.trim();
  }

  onProgress?.(
    `Lumi AI đang biên soạn ${selectedOutputs.length} loại học liệu từ ${bundle.chapters.length} chương mục (${bundle.combinedText.length.toLocaleString("vi-VN")} ký tự)...`
  );

  try {
    const ingestRes = await fetch("/api/ingest", {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: bundle.combinedTitle,
        text: bundle.combinedText,
        sourceType: bundle.primarySourceType,
        enrichmentEnabled,
        selectedOutputs,
        chapters: bundle.chapters,
      }),
    });

    const ingestData = await ingestRes.json();
    if (!ingestRes.ok) {
      throw new Error(
        ingestData.error || "Không thể tổng hợp bộ học liệu từ AI."
      );
    }

    const nb = ingestData.notebook as StudyNotebook;
    appendProcessingHistory({
      id: uid("hist"),
      fileName: bundle.combinedTitle,
      charCount: bundle.combinedText.length,
      chaptersCount: bundle.chapters.length,
      outputs: selectedOutputs,
      status: "completed",
      notebookId: nb.id,
      createdAt: new Date().toISOString(),
    });

    return nb;
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Xử lý AI thất bại không xác định.";
    appendProcessingHistory({
      id: uid("hist_err"),
      fileName: bundle.combinedTitle,
      charCount: bundle.combinedText.length,
      chaptersCount: bundle.chapters.length,
      outputs: selectedOutputs,
      status: "failed",
      errorMessage: msg,
      createdAt: new Date().toISOString(),
    });
    throw err;
  }
}

export async function ingestMultipleSources(params: {
  files: File[];
  pastedText?: string;
  youtubeUrl?: string;
  title?: string;
  enrichmentEnabled: boolean;
  selectedOutputs?: StudyMaterialKind[];
  customApiKey?: string;
  onProgress?: (statusText: string) => void;
}): Promise<StudyNotebook> {
  const bundle = await extractSourcesWithChapters(params);
  return generateFromExtractedBundle({
    bundle,
    enrichmentEnabled: params.enrichmentEnabled,
    selectedOutputs: params.selectedOutputs || [
      "outline",
      "mindmap",
      "flashcards",
      "quiz",
      "slides",
      "podcast",
      "shorts",
    ],
    customApiKey: params.customApiKey,
    onProgress: params.onProgress,
  });
}
