import { SlideDeck } from "@/types/luminote";

export async function exportSlideDeckToPptx(deck: SlideDeck): Promise<void> {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();

  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 inches
  pptx.author = "LumiNote AI";
  pptx.title = deck.title;
  pptx.subject = deck.subtitle;

  const BRAND_DARK = "1E3A5F"; // Deep Navy
  const BRAND_PRIMARY = "0D9488"; // Knowledge Teal
  const BRAND_ACCENT = "F59E0B"; // Lumi Amber
  const TEXT_DARK = "1E293B";
  const TEXT_MUTED = "475569";
  const BG_LIGHT = "F8FAFC";

  deck.slides.forEach((slideData, idx) => {
    const slide = pptx.addSlide();

    if (slideData.layout === "title" || idx === 0) {
      slide.background = { color: BRAND_DARK };

      // Accent top bar
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.7,
        y: 1.4,
        w: 1.4,
        h: 0.1,
        fill: { color: BRAND_ACCENT },
      });

      slide.addText(slideData.title, {
        x: 0.7,
        y: 1.75,
        w: 11.8,
        h: 1.8,
        fontSize: 38,
        bold: true,
        color: "FFFFFF",
        fontFace: "Arial",
        valign: "top",
      });

      if (slideData.subtitle || deck.subtitle) {
        slide.addText(slideData.subtitle || deck.subtitle, {
          x: 0.7,
          y: 3.7,
          w: 11.0,
          h: 1.2,
          fontSize: 20,
          color: "C7D2FE",
          fontFace: "Arial",
        });
      }

      slide.addText("LumiNote — Upload Once, Illuminate Everything", {
        x: 0.7,
        y: 6.65,
        w: 10,
        h: 0.4,
        fontSize: 12,
        color: "94A3B8",
        fontFace: "Arial",
      });
    } else {
      slide.background = { color: BG_LIGHT };

      // Header bar
      slide.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.33,
        h: 0.12,
        fill: { color: BRAND_PRIMARY },
      });

      // Slide number pill
      slide.addText(`${idx + 1} / ${deck.slides.length}`, {
        x: 11.8,
        y: 0.35,
        w: 1.0,
        h: 0.35,
        fontSize: 11,
        color: TEXT_MUTED,
        align: "right",
        fontFace: "Arial",
      });

      // Title
      slide.addText(slideData.title, {
        x: 0.7,
        y: 0.4,
        w: 10.8,
        h: 0.8,
        fontSize: 26,
        bold: true,
        color: BRAND_DARK,
        fontFace: "Arial",
      });

      if (slideData.subtitle) {
        slide.addText(slideData.subtitle, {
          x: 0.7,
          y: 1.15,
          w: 11.5,
          h: 0.45,
          fontSize: 14,
          color: BRAND_PRIMARY,
          fontFace: "Arial",
        });
      }

      // Card container
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.7,
        y: 1.75,
        w: 11.9,
        h: 4.9,
        fill: { color: "FFFFFF" },
        line: { color: "E2E8F0", width: 1 },
      });

      const bulletItems = slideData.bullets.map((b) => ({
        text: b,
        options: {
          bullet: { code: "2022" },
          fontSize: 16,
          color: TEXT_DARK,
          fontFace: "Arial",
          paraSpaceAfter: 12,
        },
      }));

      slide.addText(bulletItems, {
        x: 1.05,
        y: 2.05,
        w: 11.2,
        h: 4.3,
        valign: "top",
      });

      slide.addText(`LumiNote Studio • ${deck.title}`, {
        x: 0.7,
        y: 6.9,
        w: 11.9,
        h: 0.35,
        fontSize: 10,
        color: "94A3B8",
        fontFace: "Arial",
      });
    }

    if (slideData.speakerNotes) {
      slide.addNotes(slideData.speakerNotes);
    }
  });

  // Bonus Q&A slide if present
  if (deck.predictedQA && deck.predictedQA.length > 0) {
    const qaSlide = pptx.addSlide();
    qaSlide.background = { color: "FFFBEB" }; // Warm Amber 50

    qaSlide.addText("Dự đoán câu hỏi phản biện (Q&A)", {
      x: 0.7,
      y: 0.45,
      w: 11.8,
      h: 0.7,
      fontSize: 26,
      bold: true,
      color: BRAND_DARK,
      fontFace: "Arial",
    });

    const qaRows = deck.predictedQA.slice(0, 5).map((qa, i) => ({
      text: `${i + 1}. ${qa.question}\n    → Gợi ý: ${qa.suggestedAnswer}`,
      options: {
        fontSize: 13,
        color: TEXT_DARK,
        fontFace: "Arial",
        paraSpaceAfter: 10,
      },
    }));

    qaSlide.addText(qaRows, {
      x: 0.7,
      y: 1.35,
      w: 11.9,
      h: 5.5,
      valign: "top",
    });
  }

  const safeName = deck.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s-_]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 48);

  await pptx.writeFile({ fileName: `LumiNote_${safeName || "Slides"}.pptx` });
}
