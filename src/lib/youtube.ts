export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m?.[1]) return m[1];
  }
  return null;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchYouTubeContent(urlOrId: string): Promise<{
  title: string;
  transcriptText: string;
}> {
  const videoId = extractYouTubeVideoId(urlOrId);
  if (!videoId) {
    throw new Error("Đường dẫn YouTube không hợp lệ.");
  }

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const res = await fetch(watchUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      "Accept-Language": "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7",
    },
  });

  if (!res.ok) {
    throw new Error("Không thể kết nối tới YouTube để lấy nội dung bài giảng.");
  }

  const html = await res.text();

  // Extract title
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const rawTitle = titleMatch?.[1]
    ? decodeHtmlEntities(titleMatch[1].replace(/\s*-\s*YouTube$/i, ""))
    : `Bài giảng YouTube (${videoId})`;

  // Try extracting captionTracks JSON from ytInitialPlayerResponse
  const captionMatch = html.match(/"captionTracks":(\[[\s\S]*?\])/);
  if (captionMatch?.[1]) {
    try {
      const tracks = JSON.parse(captionMatch[1]) as {
        baseUrl: string;
        languageCode: string;
      }[];
      const chosen =
        tracks.find((t) => t.languageCode.startsWith("vi")) ||
        tracks.find((t) => t.languageCode.startsWith("en")) ||
        tracks[0];

      if (chosen?.baseUrl) {
        const capRes = await fetch(chosen.baseUrl);
        if (capRes.ok) {
          const xml = await capRes.text();
          const lines: string[] = [];
          const regex = /<text start="([\d.]+)"[^>]*>([\s\S]*?)<\/text>/g;
          let m: RegExpExecArray | null;
          let bucketText: string[] = [];
          let bucketStart = 0;

          while ((m = regex.exec(xml)) !== null) {
            const sec = Math.floor(Number(m[1] || 0));
            const cleaned = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ""));
            if (!cleaned) continue;

            if (bucketText.length === 0) bucketStart = sec;
            bucketText.push(cleaned);

            if (bucketText.join(" ").length > 350) {
              const mm = String(Math.floor(bucketStart / 60)).padStart(2, "0");
              const ss = String(bucketStart % 60).padStart(2, "0");
              lines.push(`[${mm}:${ss}] ${bucketText.join(" ")}`);
              bucketText = [];
            }
          }

          if (bucketText.length > 0) {
            const mm = String(Math.floor(bucketStart / 60)).padStart(2, "0");
            const ss = String(bucketStart % 60).padStart(2, "0");
            lines.push(`[${mm}:${ss}] ${bucketText.join(" ")}`);
          }

          if (lines.length > 0) {
            return {
              title: rawTitle,
              transcriptText: lines.join("\n\n"),
            };
          }
        }
      }
    } catch {
      // Fallback to description below
    }
  }

  // Fallback: extract shortDescription from ytInitialPlayerResponse
  const descMatch = html.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
  if (descMatch?.[1]) {
    try {
      const desc = JSON.parse(`"${descMatch[1]}"`) as string;
      if (desc.trim().length > 40) {
        return {
          title: rawTitle,
          transcriptText: `[Trang 1] Tiêu đề video: ${rawTitle}\n\nMô tả & Tóm tắt bài giảng:\n${desc.trim()}`,
        };
      }
    } catch {
      // ignore
    }
  }

  throw new Error(
    "Video YouTube này không mở phụ đề (CC/Transcript) công khai. Bạn hãy chọn video có bật CC hoặc dán nội dung bài giảng sang tab 'Dán văn bản' nhé!"
  );
}
