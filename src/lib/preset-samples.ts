import { StudyNotebook } from "@/types/luminote";
import { createInitialFSRS } from "@/lib/fsrs";

export function createPresetNotebook(
  preset: "kinh-te-so" | "chuoi-cung-ung" | "youtube-ai"
): StudyNotebook {
  const now = new Date().toISOString();

  if (preset === "kinh-te-so") {
    return {
      id: "preset_kinh_te_so",
      title: "Kinh tế số: Nền tảng, Dữ liệu & Chuyển đổi số",
      sourceName: "Giao_trinh_Kinh_te_so.pdf",
      sourceType: "pdf",
      aiMode: "demo",
      enrichmentEnabled: true,
      createdAt: now,
      updatedAt: now,
      rawText: `[Trang 1] Kinh tế số (Digital Economy) là toàn bộ hoạt động kinh tế dựa trên công nghệ số, dữ liệu lớn và nền tảng kết nối Internet.
Hiệu ứng mạng lưới (Network Effects): Giá trị của một nền tảng tăng theo cấp số nhân khi số lượng người dùng tham gia tăng lên.
[Trang 2] Kinh tế nền tảng (Platform Economy) kết nối trực tiếp bên cung và bên cầu với chi phí biên gần bằng 0.
Tại Việt Nam, thanh toán không tiền mặt (VietQR, ví điện tử) và thương mại điện tử là hai động lực tăng trưởng nhanh nhất.`,
      outline: {
        summary:
          "Giáo trình phân tích cấu trúc Kinh tế số, sức mạnh của Hiệu ứng mạng lưới (Network Effects), mô hình Kinh tế nền tảng với chi phí biên gần bằng 0 và bức tranh chuyển đổi số tại Việt Nam.",
        sections: [
          {
            id: "kts_1",
            heading: "1. Bản chất Kinh tế số & Hiệu ứng mạng lưới",
            cue: "Vì sao các nền tảng số càng đông người dùng càng khó bị đánh bại?",
            content:
              "Hiệu ứng mạng lưới trực tiếp và gián tiếp tạo ra rào cản gia nhập cực lớn: càng nhiều người mua thì càng hút nhiều người bán và ngược lại.",
            keyPoints: [
              "Dữ liệu trở thành tư liệu sản xuất mới bên cạnh vốn và lao động.",
              "Chi phí biên để phục vụ thêm 1 người dùng số gần như bằng 0.",
            ],
            sourceType: "source",
            citation: "Từ tài liệu gốc - Trang 1",
          },
          {
            id: "kts_2",
            heading: "2. Thực tiễn Kinh tế số Việt Nam (VietQR & TMĐT)",
            cue: "Việt Nam đang bứt phá ở mảng nào trong kinh tế số Đông Nam Á?",
            content:
              "Hạ tầng thanh toán số qua VietQR và thương mại điện tử qua livestream (Shoppertainment) đang giúp doanh nghiệp vừa và nhỏ tiếp cận hàng triệu khách hàng.",
            keyPoints: [
              "Thanh toán không tiền mặt phổ cập từ thành thị đến nông thôn.",
              "AI tạo sinh giúp tối ưu hóa vận hành và chăm sóc khách hàng 24/7.",
            ],
            sourceType: "enrichment",
            citation: "Lumi Mở rộng",
          },
        ],
      },
      flashcards: [
        {
          id: "fc_kts_1",
          front: "Hiệu ứng mạng lưới (Network Effects) là gì?",
          back: "Hiện tượng giá trị của sản phẩm/nền tảng tăng lên khi có thêm nhiều người sử dụng tham gia vào mạng lưới.",
          hint: "Ví dụ: Zalo, Shopee, Grab.",
          citation: "Từ tài liệu gốc - Trang 1",
          fsrs: createInitialFSRS(),
        },
        {
          id: "fc_kts_2",
          front: "Vì sao sản phẩm số có 'chi phí biên gần bằng 0'?",
          back: "Sau khi đã xây dựng phần mềm hoặc nội dung gốc, việc nhân bản cho người dùng thứ 1.000.000 hầu như không tốn thêm chi phí vật liệu.",
          hint: "So sánh với sản xuất một chiếc áo vật lý.",
          citation: "Từ tài liệu gốc - Trang 2",
          fsrs: createInitialFSRS(),
        },
      ],
      quiz: [
        {
          id: "q_kts_1",
          question: "Đặc trưng nổi bật nhất của mô hình Kinh tế nền tảng (Platform Economy) là gì?",
          options: [
            "Tự sở hữu toàn bộ nhà máy sản xuất hàng hóa",
            "Kết nối đa chiều giữa bên cung và bên cầu, tận dụng hiệu ứng mạng lưới",
            "Chỉ hoạt động ngoại tuyến tại một địa phương",
            "Không sử dụng dữ liệu người dùng",
          ],
          correctIndex: 1,
          explanation: "Nền tảng tạo ra hệ sinh thái kết nối cung - cầu và hưởng lợi từ hiệu ứng mạng lưới.",
          memoryTip: "Mẹo nhớ: 'Nền tảng = Cầu nối + Dữ liệu + Hiệu ứng mạng lưới'.",
          citation: "Từ tài liệu gốc - Trang 2",
          bloomLevel: "Thông hiểu",
        },
      ],
      slideDeck: {
        title: "Kinh tế số & Mô hình Nền tảng",
        subtitle: "Tổng hợp từ Giao_trinh_Kinh_te_so.pdf",
        slides: [
          {
            id: "s_kts_1",
            title: "Kinh tế số & Hiệu ứng Mạng lưới",
            subtitle: "Động lực tăng trưởng mới của doanh nghiệp Việt Nam",
            bullets: [],
            speakerNotes: "Giới thiệu khái niệm Kinh tế số và vai trò trung tâm của dữ liệu.",
            layout: "title",
          },
          {
            id: "s_kts_2",
            title: "1. Hiệu ứng Mạng lưới & Chi phí biên 0đ",
            subtitle: "Lợi thế quy mô trong kỷ nguyên số",
            bullets: [
              "Càng nhiều người dùng → Giá trị nền tảng tăng theo cấp số nhân.",
              "Nhân bản sản phẩm số với chi phí cận biên gần bằng 0.",
              "Ứng dụng tại Việt Nam: VietQR, TMĐT & AI.",
            ],
            speakerNotes: "Lấy ví dụ thực tế về sự bùng nổ của thanh toán QR tại Việt Nam.",
            layout: "summary",
          },
        ],
        predictedQA: [
          {
            question: "Rủi ro lớn nhất của các siêu nền tảng số là gì?",
            suggestedAnswer: "Nguy cơ độc quyền tự nhiên, lạm dụng dữ liệu cá nhân và chèn ép đối tác nhỏ lẻ nếu thiếu khung pháp lý cạnh tranh.",
          },
        ],
      },
      chatHistory: [
        {
          id: "msg_kts_1",
          role: "lumi",
          content:
            "Chào bạn! Mình đã sáng tỏ xong **Giáo trình Kinh tế số.pdf**. Bạn muốn tìm hiểu sâu hơn về *Hiệu ứng mạng lưới* hay thử trả lời 1 câu hỏi tình huống về mô hình nền tảng tại Việt Nam?",
          timestamp: now,
        },
      ],
      stats: { quizAttempts: 0, cardsReviewed: 0 },
    };
  }

  if (preset === "chuoi-cung-ung") {
    return {
      id: "preset_chuoi_cung_ung",
      title: "Quản trị Chuỗi cung ứng: Hiệu ứng Roi da & JIT",
      sourceName: "Bai_giang_Chuoi_cung_ung.pptx",
      sourceType: "txt",
      aiMode: "demo",
      enrichmentEnabled: true,
      createdAt: now,
      updatedAt: now,
      rawText: `[Slide 1] Quản trị Chuỗi cung ứng (SCM) là sự phối hợp dòng hàng hóa, dòng thông tin và dòng tài chính từ nhà cung cấp đến khách hàng cuối cùng.
[Slide 2] Hiệu ứng Roi da (Bullwhip Effect): Biến động nhỏ ở nhu cầu khách hàng lẻ bị khuếch đại dần khi truyền ngược về nhà sản xuất và nhà cung cấp nguyên liệu.
[Slide 3] Just-In-Time (JIT): Sản xuất đúng sản phẩm, đúng số lượng, đúng thời điểm để giảm tồn kho xuống mức tối thiểu.`,
      outline: {
        summary:
          "Bài giảng tập trung vào 3 dòng chảy trong Chuỗi cung ứng (Hàng hóa – Thông tin – Tài chính), nguyên nhân gây ra Hiệu ứng Roi da (Bullwhip Effect) và triết lý tinh gọn Just-In-Time (JIT).",
        sections: [
          {
            id: "ccu_1",
            heading: "1. Hiệu ứng Roi da (Bullwhip Effect)",
            cue: "Tại sao một thay đổi nhỏ ở siêu thị lại làm nhà máy sản xuất dư thừa hàng?",
            content:
              "Do thiếu chia sẻ thông tin thời gian thực, mỗi khâu trung gian đều đặt hàng dự phòng cao hơn mức thực tế, tạo ra sóng dao động tồn kho cực lớn ở đầu nguồn.",
            keyPoints: [
              "Nguyên nhân: Dự báo sai lệch, gom đơn hàng theo lô, biến động giá khuyến mãi.",
              "Giải pháp: Chia sẻ dữ liệu POS trực tiếp và áp dụng mô hình VMI.",
            ],
            sourceType: "source",
            citation: "Từ tài liệu gốc - Slide 2",
          },
          {
            id: "ccu_2",
            heading: "2. Just-In-Time (JIT) & Bài học chuỗi cung ứng Việt Nam",
            cue: "Khi nào JIT trở nên rủi ro trong bối cảnh đứt gãy toàn cầu?",
            content:
              "JIT giúp giảm chi phí lưu kho tối đa, nhưng khi xảy ra dịch bệnh hoặc tắc nghẽn cảng biển, doanh nghiệp cần kết hợp chiến lược 'Just-In-Case' cho linh kiện thiết yếu.",
            keyPoints: [
              "Cân bằng giữa Tinh gọn (Lean) và Linh hoạt (Agile).",
              "Đa dạng hóa nguồn cung (China + 1) giúp Việt Nam hút vốn FDI sản xuất.",
            ],
            sourceType: "enrichment",
            citation: "Lumi Mở rộng",
          },
        ],
      },
      flashcards: [
        {
          id: "fc_ccu_1",
          front: "Hiệu ứng Roi da (Bullwhip Effect) là gì?",
          back: "Hiện tượng thông tin nhu cầu bị bóp méo và khuếch đại dần khi đi ngược từ người tiêu dùng cuối cùng về nhà sản xuất đầu nguồn.",
          hint: "Hình dung chuyển động của chiếc roi da từ tay cầm ra đầu roi.",
          citation: "Từ tài liệu gốc - Slide 2",
          fsrs: createInitialFSRS(),
        },
        {
          id: "fc_ccu_2",
          front: "Triết lý cốt lõi của Just-In-Time (JIT)?",
          back: "Sản xuất và giao nhận đúng mặt hàng, đúng số lượng, đúng thời điểm cần thiết để triệt tiêu lãng phí tồn kho.",
          hint: "Khởi nguồn từ hệ thống sản xuất Toyota.",
          citation: "Từ tài liệu gốc - Slide 3",
          fsrs: createInitialFSRS(),
        },
      ],
      quiz: [
        {
          id: "q_ccu_1",
          question: "Biện pháp hiệu quả nhất để giảm Hiệu ứng Roi da trong chuỗi cung ứng là gì?",
          options: [
            "Tăng mức tồn kho an toàn ở mọi đại lý lên gấp 3 lần",
            "Chia sẻ minh bạch dữ liệu bán hàng thực tế (POS) xuyên suốt chuỗi cung ứng",
            "Ngừng mọi chương trình khuyến mãi vĩnh viễn",
            "Chỉ giao hàng 1 lần mỗi năm",
          ],
          correctIndex: 1,
          explanation: "Minh bạch thông tin nhu cầu thực từ điểm bán lẻ giúp nhà sản xuất lập kế hoạch chính xác, triệt tiêu đặt hàng ảo.",
          memoryTip: "Mẹo nhớ: 'Trị Roi da bằng Dữ liệu minh bạch (POS)'.",
          citation: "Từ tài liệu gốc - Slide 2",
          bloomLevel: "Vận dụng",
        },
      ],
      slideDeck: {
        title: "Quản trị Chuỗi cung ứng: Bullwhip & JIT",
        subtitle: "Tổng hợp từ Bai_giang_Chuoi_cung_ung.pptx",
        slides: [
          {
            id: "s_ccu_1",
            title: "Quản trị Chuỗi cung ứng Hiện đại",
            subtitle: "Kiểm soát Hiệu ứng Roi da & Tối ưu tồn kho JIT",
            bullets: [],
            speakerNotes: "Mở đầu bằng câu chuyện thiếu hàng giả tạo trong chuỗi cung ứng.",
            layout: "title",
          },
          {
            id: "s_ccu_2",
            title: "Hiệu ứng Roi da & Giải pháp Dữ liệu",
            subtitle: "Làm mượt dòng thông tin từ bán lẻ tới nhà máy",
            bullets: [
              "Biến động nhỏ ở đầu cuối → Sóng lớn ở nhà cung cấp.",
              "Giải pháp: Chia sẻ dữ liệu POS & Quản lý tồn kho bởi nhà cung cấp (VMI).",
              "Kết hợp JIT và dự phòng chiến lược cho linh kiện lõi.",
            ],
            speakerNotes: "Nhấn mạnh bài học cân bằng Lean và Agile.",
            layout: "summary",
          },
        ],
        predictedQA: [
          {
            question: "Khi đứt gãy logistics (như khủng hoảng Biển Đỏ), JIT có còn tối ưu không?",
            suggestedAnswer: "Doanh nghiệp nên chuyển sang mô hình lai (Hybrid): dùng JIT cho hàng hóa ổn định nội địa và dự phòng tồn kho an toàn (Just-In-Case) cho linh kiện nhập khẩu đường dài.",
          },
        ],
      },
      chatHistory: [
        {
          id: "msg_ccu_1",
          role: "lumi",
          content:
            "Chào bạn! Mình đã đọc xong **Bài giảng Chuỗi cung ứng.pptx**. Theo bạn, nếu một hãng trà sữa bất ngờ giảm giá 50% trong 2 ngày cuối tuần mà không báo trước cho nhà cung cấp trân châu, điều gì sẽ xảy ra ở tuần tiếp theo?",
          timestamp: now,
        },
      ],
      stats: { quizAttempts: 0, cardsReviewed: 0 },
    };
  }

  // preset === "youtube-ai"
  return {
    id: "preset_youtube_ai",
    title: "Bài giảng YouTube: Cách mạng AI Tạo sinh & Prompting",
    sourceName: "YouTube: AI_Tao_Sinh_Cho_Nguoi_Moi.mp4 (Transcript)",
    sourceType: "txt",
    aiMode: "demo",
    enrichmentEnabled: true,
    createdAt: now,
    updatedAt: now,
    rawText: `[00:45] Large Language Model (LLM) hoạt động bằng cách dự đoán token tiếp theo dựa trên xác suất ngữ cảnh từ hàng tỷ văn bản đã học.
[04:20] Ảo giác AI (Hallucination): Khi thiếu dữ liệu xác thực, mô hình có thể tự tin bịa ra thông tin nghe rất hợp lý nhưng sai sự thật.
[08:15] RAG (Retrieval-Augmented Generation) kết hợp tìm kiếm tài liệu gốc trước khi trả lời để giảm tối đa ảo giác và trích dẫn nguồn minh bạch.`,
    outline: {
      summary:
        "Video giải thích cơ chế dự đoán token của Mô hình ngôn ngữ lớn (LLM), nguyên nhân gây ra ảo giác AI (Hallucination) và lý do kiến trúc RAG là chìa khóa cho AI giáo dục đáng tin cậy.",
      sections: [
        {
          id: "yt_1",
          heading: "1. Cơ chế LLM & Hiện tượng Ảo giác AI",
          cue: "Vì sao AI đôi khi trả lời sai nhưng giọng điệu vẫn cực kỳ tự tin?",
          content:
            "LLM tối ưu hóa xác suất ghép từ tự nhiên chứ không tự kiểm tra tính đúng sai thực tế nếu không được nối với nguồn dữ liệu chuẩn.",
          keyPoints: [
            "LLM dự đoán token tiếp theo dựa trên ngữ cảnh.",
            "Cần kiểm chứng nguồn thay vì tin tuyệt đối 100%.",
          ],
          sourceType: "source",
          citation: "Từ tài liệu gốc - 04:20",
        },
        {
          id: "yt_2",
          heading: "2. Kiến trúc RAG & Cách LumiNote chống học vẹt",
          cue: "RAG giải quyết bài toán tin cậy như thế nào?",
          content:
            "RAG truy xuất đúng đoạn tài liệu gốc trước rồi mới tổng hợp câu trả lời, đồng thời gắn nhãn trích dẫn để người học kiểm tra trong 1 giây.",
          keyPoints: [
            "Tách bạch tri thức gốc và phần mở rộng.",
            "Kết hợp Socratic Prompting để người học tự tư duy.",
          ],
          sourceType: "enrichment",
          citation: "Lumi Mở rộng",
        },
      ],
    },
    flashcards: [
      {
        id: "fc_yt_1",
        front: "RAG (Retrieval-Augmented Generation) giúp ích gì cho AI học tập?",
        back: "Truy xuất thông tin từ tài liệu gốc tin cậy trước khi sinh câu trả lời, giúp giảm ảo giác AI và trích dẫn được nguồn chính xác.",
        hint: "R = Retrieval (Truy xuất).",
        citation: "Từ tài liệu gốc - 08:15",
        fsrs: createInitialFSRS(),
      },
      {
        id: "fc_yt_2",
        front: "Vì sao Mô hình ngôn ngữ lớn (LLM) có thể sinh ra 'Ảo giác AI'?",
        back: "Vì LLM hoạt động bằng cách dự đoán token tiếp theo theo xác suất ngữ cảnh chứ không tự đối chiếu sự thật nếu thiếu nguồn dữ liệu xác thực.",
        hint: "Xem mốc video [00:45] và [04:20].",
        citation: "Từ tài liệu gốc - 04:20",
        fsrs: createInitialFSRS(),
      },
    ],
    quiz: [
      {
        id: "q_yt_1",
        question: "Nguyên nhân chính dẫn đến hiện tượng 'Ảo giác AI' (Hallucination) là gì?",
        options: [
          "Máy tính bị hết pin khi đang chạy",
          "Mô hình dự đoán chuỗi từ có xác suất hợp lý nhất thay vì kiểm chứng sự thật từ nguồn gốc",
          "Do người dùng gõ tiếng Việt có dấu",
          "Do màn hình hiển thị sai font chữ",
        ],
        correctIndex: 1,
        explanation: "LLM sinh văn bản theo xác suất ngôn ngữ; khi thiếu ngữ cảnh chuẩn (như RAG), nó có thể tạo thông tin sai nhưng nghe rất thuyết phục.",
        memoryTip: "Mẹo nhớ: 'Không có RAG = AI dễ đoán mò'.",
        citation: "Từ tài liệu gốc - 04:20",
        bloomLevel: "Thông hiểu",
      },
    ],
    slideDeck: {
      title: "Hiểu đúng về AI Tạo sinh & RAG",
      subtitle: "Bóc băng từ Link YouTube bài giảng",
      slides: [
        {
          id: "s_yt_1",
          title: "AI Tạo sinh & Kiến trúc RAG",
          subtitle: "Làm chủ AI thông minh thay vì phụ thuộc mù quáng",
          bullets: [],
          speakerNotes: "Giải thích ngắn gọn cách LLM hoạt động cho người mới bắt đầu.",
          layout: "title",
        },
        {
          id: "s_yt_2",
          title: "RAG — Chìa khóa chống Ảo giác AI",
          subtitle: "Truy xuất đúng nguồn trước khi trả lời",
          bullets: [
            "LLM sinh chữ theo xác suất → Có thể bịa thông tin.",
            "RAG nối trực tiếp vào giáo trình PDF/Slide của bạn.",
            "Luôn đối chiếu trích dẫn [Trang X] để đảm bảo chính xác.",
          ],
          speakerNotes: "Đây cũng chính là nguyên lý cốt lõi vận hành LumiNote.",
          layout: "summary",
        },
      ],
      predictedQA: [
        {
          question: "Người học nên dùng AI thế nào để không bị giảm điểm thi thật?",
          suggestedAnswer: "Dùng AI theo chế độ Socratic (đặt câu hỏi gợi mở, kiểm tra lỗ hổng kiến thức) thay vì nhờ AI làm bài hộ.",
        },
      ],
    },
    chatHistory: [
      {
        id: "msg_yt_1",
        role: "lumi",
        content:
          "Mình đã bóc băng xong **Link YouTube bài giảng AI Tạo sinh**! Theo bạn, vì sao khi ôn thi đại học, việc dùng AI có trích dẫn tài liệu gốc lại quan trọng hơn hỏi ChatGPT thông thường?",
        timestamp: now,
      },
    ],
    stats: { quizAttempts: 0, cardsReviewed: 0 },
  };
}
