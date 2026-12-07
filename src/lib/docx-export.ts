import { StudyNotebook } from "@/types/luminote";

export interface BloomDistribution {
  remember: number; // Nhận biết %
  understand: number; // Thông hiểu %
  apply: number; // Vận dụng %
  analyze: number; // Vận dụng cao %
}

export async function exportBloomExamToDocx(params: {
  notebook: StudyNotebook;
  distribution: BloomDistribution;
  totalQuestions: number;
  examCodes: number;
}): Promise<void> {
  const { notebook, distribution, totalQuestions, examCodes } = params;
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } =
    await import("docx");

  const cRemember = Math.round((totalQuestions * distribution.remember) / 100);
  const cUnderstand = Math.round((totalQuestions * distribution.understand) / 100);
  const cApply = Math.round((totalQuestions * distribution.apply) / 100);
  const cAnalyze = Math.max(0, totalQuestions - cRemember - cUnderstand - cApply);

  const children: InstanceType<typeof Paragraph>[] = [
    new Paragraph({
      text: `NGÂN HÀNG ĐỀ THI CHUẨN BLOOM — ${notebook.title.toUpperCase()}`,
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `Nguồn học liệu: ${notebook.sourceName} • Tổng: ${totalQuestions} câu • ${examCodes} mã đề trộn sẵn`,
          italics: true,
          size: 22,
        }),
      ],
    }),
    new Paragraph({ text: "" }),
    new Paragraph({
      text: "I. MA TRẬN PHÂN BỔ THANG TƯ DUY BLOOM",
      heading: HeadingLevel.HEADING_2,
    }),
    new Paragraph({
      text: `• Nhận biết (${distribution.remember}%): ${cRemember} câu`,
    }),
    new Paragraph({
      text: `• Thông hiểu (${distribution.understand}%): ${cUnderstand} câu`,
    }),
    new Paragraph({
      text: `• Vận dụng (${distribution.apply}%): ${cApply} câu`,
    }),
    new Paragraph({
      text: `• Vận dụng cao (${distribution.analyze}%): ${cAnalyze} câu`,
    }),
    new Paragraph({ text: "" }),
  ];

  const baseQuestions = notebook.quiz.length > 0 ? notebook.quiz : [];

  for (let codeIdx = 0; codeIdx < examCodes; codeIdx++) {
    const codeName = `MÃ ĐỀ ${101 + codeIdx}`;
    children.push(
      new Paragraph({
        text: `II.${codeIdx + 1}. ${codeName} (Đã trộn thứ tự câu hỏi)`,
        heading: HeadingLevel.HEADING_2,
      })
    );

    if (baseQuestions.length === 0) {
      children.push(
        new Paragraph({
          text: "(Chưa có câu hỏi mẫu trong học liệu này.)",
        })
      );
    } else {
      // Rotate questions deterministically per exam code
      const rotated = baseQuestions.map(
        (_, i) => baseQuestions[(i + codeIdx) % baseQuestions.length]
      );
      rotated.forEach((q, qIdx) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Câu ${qIdx + 1} [${q.bloomLevel}] (${q.citation}): `,
                bold: true,
              }),
              new TextRun({ text: q.question }),
            ],
          })
        );
        q.options.forEach((opt, oIdx) => {
          children.push(
            new Paragraph({
              text: `    ${String.fromCharCode(65 + oIdx)}. ${opt}`,
            })
          );
        });
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `    → Đáp án đúng: ${String.fromCharCode(65 + q.correctIndex)}`,
                bold: true,
              }),
            ],
          })
        );
        children.push(new Paragraph({ text: "" }));
      });
    }
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `LumiNote_De_Thi_Bloom_${examCodes}_Ma_De.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
