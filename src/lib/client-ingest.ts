import { StudyNotebook } from "@/types/luminote";

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

/**
 * Tự động nén ảnh lớn (ví dụ ảnh chụp điện thoại 5–12MB) xuống <= ~500KB
 * để upload hàng loạt nhiều ảnh cùng lúc siêu nhanh và không bị giới hạn 4.5MB của Vercel.
 */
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

export async function ingestMultipleSources(params: {
  files: File[];
  pastedText?: string;
  youtubeUrl?: string;
  title?: string;
  enrichmentEnabled: boolean;
  customApiKey?: string;
  onProgress?: (statusText: string) => void;
}): Promise<StudyNotebook> {
  const {
    files,
    pastedText,
    youtubeUrl,
    title,
    enrichmentEnabled,
    customApiKey,
    onProgress,
  } = params;

  const headers: Record<string, string> = {};
  if (customApiKey?.trim()) {
    headers["x-gemini-api-key"] = customApiKey.trim();
  }

  const extractedParts: { label: string; text: string; sourceType: string }[] = [];

  // 1. Trích xuất từng file & hình ảnh theo lô song song (3 file/lượt)
  if (files.length > 0) {
    let completed = 0;
    const concurrency = 3;

    for (let i = 0; i < files.length; i += concurrency) {
      const batch = files.slice(i, i + concurrency);
      const results = await Promise.all(
        batch.map(async (rawFile) => {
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
            `Đã đọc ${completed}/${files.length} tệp (${rawFile.name})...`
          );

          return {
            label: rawFile.name,
            text: String(data.text || "").trim(),
            sourceType: String(data.sourceType || "txt"),
          };
        })
      );
      extractedParts.push(...results);
    }
  }

  // 2. Nếu có Link YouTube
  if (youtubeUrl?.trim()) {
    onProgress?.("Đang bóc băng phụ đề video YouTube...");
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
    });
  }

  // 3. Nếu có Văn bản dán thêm
  if (pastedText?.trim()) {
    extractedParts.push({
      label: title?.trim() || "Ghi chú văn bản",
      text: pastedText.trim(),
      sourceType: "paste",
    });
  }

  const validParts = extractedParts.filter((p) => p.text.length > 0);
  if (validParts.length === 0) {
    throw new Error(
      "Không trích xuất được nội dung nào. Hãy thử lại với file hoặc hình ảnh rõ nét hơn."
    );
  }

  // Gộp tất cả nguồn thành 1 bộ tài liệu thống nhất (không giới hạn số chữ)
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

  onProgress?.(
    `Lumi đang tổng hợp ${validParts.length} nguồn (${combinedText.length.toLocaleString("vi-VN")} ký tự) thành Đề cương, Flashcard, Quiz & Slide...`
  );

  const ingestRes = await fetch("/api/ingest", {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: combinedTitle,
      text: combinedText,
      enrichmentEnabled,
    }),
  });

  const ingestData = await ingestRes.json();
  if (!ingestRes.ok) {
    throw new Error(ingestData.error || "Không thể tổng hợp bộ học liệu.");
  }

  return ingestData.notebook as StudyNotebook;
}
