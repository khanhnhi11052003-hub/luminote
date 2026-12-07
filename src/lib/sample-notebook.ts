import { StudyNotebook } from "@/types/luminote";
import { createInitialFSRS } from "@/lib/fsrs";

export function createSampleNotebook(): StudyNotebook {
  const now = new Date().toISOString();
  return {
    id: "sample_chuoi_cung_ung_kinh_te_so",
    title: "Quản trị Chuỗi cung ứng & Kinh tế số",
    sourceName: "Giao_trinh_Quan_tri_Chuoi_cung_ung_&_Kinh_te_so.pdf",
    sourceType: "pdf",
    aiMode: "demo",
    enrichmentEnabled: true,
    createdAt: now,
    updatedAt: now,
    rawText: `[Trang 1] Chương 1: Tổng quan Chuỗi cung ứng trong Kỷ nguyên Kinh tế số.
Quản trị Chuỗi cung ứng (SCM) là sự phối hợp đồng bộ 3 dòng chảy: Dòng hàng hóa (Physical Flow), Dòng thông tin (Information Flow) và Dòng tài chính (Financial Flow) từ nhà cung cấp nguyên liệu đến khách hàng cuối cùng.
Trong Kinh tế số, dữ liệu thời gian thực (Real-time Data) đóng vai trò "mạch máu" giúp các khâu dự báo nhu cầu chính xác và giảm chi phí vận hành.

[Trang 2] Chương 2: Hiệu ứng Roi da (Bullwhip Effect) & Minh bạch Dữ liệu.
Hiệu ứng Roi da xảy ra khi một biến động nhỏ về nhu cầu tại điểm bán lẻ bị khuếch đại dần lên khi truyền ngược về nhà phân phối, nhà sản xuất và nhà cung cấp cấp 1, cấp 2.
Nguyên nhân cốt lõi: (1) Dự báo theo cảm tính và cập nhật chậm; (2) Gom đơn hàng theo lô lớn (Batch Ordering); (3) Biến động giá do khuyến mãi ngắn hạn; (4) Tâm lý đặt hàng dự phòng khi thiếu nguồn cung.

[Trang 3] Chương 3: Mô hình Just-In-Time (JIT) & Tồn kho Tinh gọn.
Just-In-Time (JIT) là hệ thống sản xuất và cung ứng "đúng sản phẩm, đúng số lượng, đúng thời điểm" nhằm giảm tồn kho xuống mức tối thiểu và triệt tiêu lãng phí (Muda).
Khi kết hợp JIT với cảm biến IoT và hệ thống ERP, doanh nghiệp giảm được chi phí lưu kho, giải phóng vốn lưu động nhưng đòi hỏi độ tin cậy cực cao của nhà cung cấp và hạ tầng logistics.

[Trang 4] Chương 4: Nền tảng Số (Platform Economy) & Chuỗi cung ứng Đa kênh.
Kinh tế nền tảng kết nối trực tiếp nhà sản xuất với người tiêu dùng thông qua các sàn thương mại điện tử và hệ thống Fulfillment tự động.
Hiệu ứng mạng lưới (Network Effects) kết hợp dữ liệu bán hàng POS giúp triển khai mô hình VMI (Vendor Managed Inventory — Nhà cung cấp tự quản lý tồn kho cho nhà bán lẻ), cắt giảm 20–35% chi phí tồn kho toàn chuỗi.`,
    outline: {
      summary:
        "Môn học kết nối tư duy Quản trị Chuỗi cung ứng truyền thống (3 dòng chảy, Hiệu ứng Roi da, Just-In-Time) với sức mạnh của Kinh tế số (dữ liệu POS thời gian thực, mô hình VMI và Kinh tế nền tảng) để tối ưu chi phí tồn kho.",
      sections: [
        {
          id: "sec_1",
          heading: "1. Ba dòng chảy cốt lõi trong Chuỗi cung ứng số",
          cue: "Chuỗi cung ứng vận hành dựa trên những dòng chảy nào?",
          content:
            "Mọi chuỗi cung ứng đều xoay quanh sự đồng bộ của dòng hàng hóa, dòng thông tin và dòng tài chính. Trong kinh tế số, dòng thông tin thời gian thực là đòn bẩy quan trọng nhất để giảm độ trễ quyết định.",
          keyPoints: [
            "Dòng hàng hóa: Di chuyển xuôi từ nhà cung cấp → nhà máy → khách hàng.",
            "Dòng thông tin: Truyền hai chiều, đặc biệt dữ liệu POS từ bán lẻ ngược về đầu nguồn.",
            "Dòng tài chính: Thanh toán điện tử, tín dụng thương mại và vòng quay vốn lưu động.",
          ],
          sourceType: "source",
          citation: "Từ tài liệu gốc - Trang 1",
        },
        {
          id: "sec_2",
          heading: "2. Hiệu ứng Roi da (Bullwhip Effect) & Cách khắc phục",
          cue: "Vì sao biến động nhỏ ở siêu thị lại gây dư thừa hàng ở nhà máy?",
          content:
            "Khi các mắt xích không chia sẻ dữ liệu thực tế mà chỉ nhìn vào đơn hàng của cấp dưới, sai số dự báo bị nhân lên theo cấp số nhân từ hạ nguồn về thượng nguồn.",
          keyPoints: [
            "4 nguyên nhân chính: Dự báo lệch, gom đơn theo lô, khuyến mãi giật cục, đặt hàng phòng thủ.",
            "Giải pháp số: Chia sẻ dữ liệu POS trực tiếp và ổn định chính sách giá.",
          ],
          sourceType: "source",
          citation: "Từ tài liệu gốc - Trang 2",
        },
        {
          id: "sec_3",
          heading: "3. Mô hình Just-In-Time (JIT) & Tồn kho Tinh gọn",
          cue: "Tại sao mô hình JIT giúp giảm mạnh chi phí tồn kho?",
          content:
            "JIT thay thế việc sản xuất đẩy (Push) bằng sản xuất kéo (Pull) theo đơn hàng thực tế. Nguyên vật liệu chỉ về nhà máy ngay trước lúc lắp ráp, giúp giảm chi phí mặt bằng kho và tránh lỗi thời hàng hóa.",
          keyPoints: [
            "Giảm vốn bị chôn trong hàng tồn kho và chi phí bảo quản.",
            "Yêu cầu bắt buộc: Nhà cung cấp tin cậy + ERP/IoT đồng bộ.",
          ],
          sourceType: "source",
          citation: "Từ tài liệu gốc - Trang 3",
        },
        {
          id: "sec_4",
          heading: "4. Mô hình VMI & Chuỗi cung ứng Nền tảng",
          cue: "VMI hoạt động ra sao trong kỷ nguyên Kinh tế số?",
          content:
            "Với VMI (Vendor Managed Inventory), nhà sản xuất được quyền truy cập dữ liệu tồn kho theo thời gian thực của nhà bán lẻ để tự động bổ sung hàng đúng lúc, cắt giảm 20–35% chi phí tồn kho toàn chuỗi.",
          keyPoints: [
            "Chuyển từ đặt hàng thủ công sang bổ sung hàng tự động dựa trên dữ liệu POS.",
            "Tận dụng Hiệu ứng mạng lưới để tối ưu tuyến vận tải và kho Fulfillment.",
          ],
          sourceType: "source",
          citation: "Từ tài liệu gốc - Trang 4",
        },
        {
          id: "sec_5",
          heading: "5. Ví dụ thực tế tại Việt Nam: Vinamilk, Bách Hóa Xanh & Shopee Express",
          cue: "Doanh nghiệp Việt Nam áp dụng chuỗi cung ứng số như thế nào?",
          content:
            "Tại Việt Nam, Vinamilk áp dụng hệ thống ERP & DMS kết nối trực tiếp hơn 200.000 điểm bán lẻ giúp kiểm soát hạn sử dụng theo ngày. Trong khi đó, các trung tâm phân loại tự động (Fulfillment Center) của Shopee Express tại Bắc Ninh và TP.HCM xử lý hàng triệu đơn/ngày nhờ phân tích dữ liệu dự báo vùng miền.",
          keyPoints: [
            "F&B / FMCG: Dự báo nhu cầu theo thời tiết và mùa lễ hội để giảm hàng cận date.",
            "TMĐT Việt Nam: Kho vệ tinh (Micro-Fulfillment) rút ngắn thời gian giao hàng xuống dưới 4 giờ.",
          ],
          sourceType: "enrichment",
          citation: "Lumi Mở rộng - Ví dụ thực tế tại VN",
        },
      ],
      comparisonTable: {
        title: "So sánh Mô hình Truyền thống (Push) vs. Chuỗi cung ứng Số (JIT / VMI)",
        headers: ["Tiêu chí", "Chuỗi cung ứng Truyền thống", "Chuỗi cung ứng Số (JIT / VMI)"],
        rows: [
          ["Cơ chế sản xuất", "Đẩy (Push) theo dự báo dài hạn", "Kéo (Pull) theo dữ liệu nhu cầu thực (POS)"],
          ["Mức tồn kho", "Cao để dự phòng rủi ro đứt hàng", "Tối thiểu, quay vòng vốn lưu động nhanh"],
          ["Chia sẻ thông tin", "Rời rạc, dễ gây Hiệu ứng Roi da", "Minh bạch thời gian thực qua ERP/Cloud"],
          ["Ví dụ tại VN", "Chợ đầu mối truyền thống", "Vinamilk DMS, Shopee Fulfillment Center"],
        ],
      },
    },
    flashcards: [
      {
        id: "fc_1",
        front: "Hiệu ứng Roi da (Bullwhip Effect) trong chuỗi cung ứng là gì?",
        back: "Hiện tượng biến động nhỏ ở nhu cầu tiêu dùng cuối cùng bị khuếch đại dần lên khi thông tin truyền ngược về nhà sản xuất và nhà cung cấp nguyên liệu.",
        hint: "Liên tưởng đến chuyển động của chiếc roi da khi vung cổ tay.",
        citation: "Từ tài liệu gốc - Trang 2",
        fsrs: createInitialFSRS(),
      },
      {
        id: "fc_2",
        front: "Vì sao mô hình Just-In-Time (JIT) giúp doanh nghiệp giảm chi phí tồn kho?",
        back: "Vì nguyên vật liệu và hàng hóa chỉ được sản xuất/giao nhận đúng số lượng và đúng thời điểm cần dùng, triệt tiêu chi phí lưu kho, bảo quản và vốn bị chôn.",
        hint: "Chuyển từ sản xuất 'đẩy' sang 'kéo' theo đơn hàng thực.",
        citation: "Từ tài liệu gốc - Trang 3",
        fsrs: createInitialFSRS(),
      },
      {
        id: "fc_3",
        front: "Mô hình VMI (Vendor Managed Inventory) khác gì với cách đặt hàng truyền thống?",
        back: "Trong VMI, nhà cung cấp được xem trực tiếp dữ liệu tồn kho/bán hàng (POS) của nhà bán lẻ và chủ động lên kế hoạch bổ sung hàng, giúp giảm 20–35% chi phí tồn kho.",
        hint: "Ai là người chủ động kiểm tra kệ hàng và châm hàng?",
        citation: "Từ tài liệu gốc - Trang 4",
        fsrs: createInitialFSRS(),
      },
      {
        id: "fc_4",
        front: "Tại Việt Nam, các sàn TMĐT dùng giải pháp gì để giao hàng hỏa tốc trong 2–4 giờ?",
        back: "Kết hợp dự báo nhu cầu bằng AI theo khu vực và đặt sẵn hàng bán chạy tại các kho vệ tinh (Micro-Fulfillment Center) gần nội đô.",
        hint: "Nghĩ về cách Shopee Express / TikiNOW phân bổ kho hàng.",
        citation: "Lumi Mở rộng - Ví dụ thực tế tại VN",
        fsrs: createInitialFSRS(),
      },
    ],
    quiz: [
      {
        id: "q_1",
        question: "Biện pháp nào hiệu quả nhất để triệt tiêu Hiệu ứng Roi da (Bullwhip Effect) trong chuỗi cung ứng số?",
        options: [
          "Tăng mức tồn kho an toàn ở tất cả các đại lý lên gấp đôi",
          "Chia sẻ dữ liệu bán hàng POS theo thời gian thực xuyên suốt các mắt xích",
          "Chỉ giao hàng theo lô cực lớn mỗi quý một lần",
          "Tăng giá bán lẻ vào cuối tuần",
        ],
        correctIndex: 1,
        explanation: "Hiệu ứng Roi da bắt nguồn từ sự méo mó thông tin giữa các cấp trung gian. Chia sẻ dữ liệu POS thực tế giúp nhà sản xuất nhìn thấy đúng nhu cầu người tiêu dùng.",
        memoryTip: "Mẹo nhớ: 'Trị Roi da = Dữ liệu POS minh bạch'.",
        citation: "Từ tài liệu gốc - Trang 2",
        bloomLevel: "Thông hiểu",
      },
      {
        id: "q_2",
        question: "Lợi ích tài chính trực tiếp nhất khi một nhà máy áp dụng thành công Just-In-Time (JIT) là gì?",
        options: [
          "Giảm chi phí lưu kho và giải phóng vốn lưu động đang bị chôn trong hàng tồn",
          "Loại bỏ hoàn toàn nhu cầu sử dụng phần mềm ERP",
          "Không cần quan tâm đến chất lượng của nhà cung cấp",
          "Tăng gấp đôi diện tích thuê kho bãi",
        ],
        correctIndex: 0,
        explanation: "JIT giữ tồn kho ở mức tối thiểu, nhờ đó doanh nghiệp tiết kiệm tiền thuê kho, bảo hiểm, khấu hao và có thêm dòng tiền lưu động.",
        memoryTip: "Mẹo nhớ: 'JIT = Đúng lúc, Đúng lượng → Tiền không nằm chết trong kho'.",
        citation: "Từ tài liệu gốc - Trang 3",
        bloomLevel: "Nhận biết",
      },
      {
        id: "q_3",
        question: "Một chuỗi siêu thị tại TP.HCM cho phép nhà cung cấp sữa truy cập dữ liệu bán ra hằng ngày để nhà cung cấp tự động giao bù hàng khi tồn kho chạm ngưỡng. Đây là mô hình gì?",
        options: [
          "Push Manufacturing (Sản xuất đẩy)",
          "VMI (Vendor Managed Inventory)",
          "Dropshipping thuần túy",
          "Batch Ordering (Đặt hàng theo lô lớn)",
        ],
        correctIndex: 1,
        explanation: "VMI trao quyền chủ động bổ sung hàng cho nhà cung cấp dựa trên dữ liệu POS thực tế, giúp giảm 20–35% chi phí tồn kho toàn chuỗi.",
        memoryTip: "Mẹo nhớ: 'VMI = Vendor (Nhà cung cấp) tự Managed (Quản lý) kho giúp mình'.",
        citation: "Từ tài liệu gốc - Trang 4",
        bloomLevel: "Vận dụng",
      },
    ],
    slideDeck: {
      title: "Quản trị Chuỗi cung ứng & Kinh tế số",
      subtitle: "Tối ưu dòng chảy hàng hóa, triệt tiêu Hiệu ứng Roi da & Mô hình VMI",
      slides: [
        {
          id: "s_1",
          title: "Quản trị Chuỗi cung ứng & Kinh tế số",
          subtitle: "Biến dữ liệu thời gian thực thành lợi thế cạnh tranh chi phí",
          bullets: [],
          speakerNotes: "Chào thầy cô và các bạn. Hôm nay mình sẽ trình bày cách Kinh tế số đang tái định hình Quản trị Chuỗi cung ứng từ mô hình truyền thống sang JIT và VMI.",
          layout: "title",
        },
        {
          id: "s_2",
          title: "1. Ba dòng chảy & Hiệu ứng Roi da",
          subtitle: "Vì sao thiếu dữ liệu lại làm phình to tồn kho?",
          bullets: [
            "3 dòng chảy: Hàng hóa – Thông tin – Tài chính.",
            "Hiệu ứng Roi da: Sai số nhỏ ở bán lẻ khuếch đại thành sóng tồn kho ở nhà máy.",
            "Giải pháp: Minh bạch hóa dữ liệu POS theo thời gian thực.",
          ],
          speakerNotes: "Nhấn mạnh ví dụ: một đợt flash sale không báo trước có thể khiến nhà cung cấp bao bì sản xuất dư thừa suốt 2 tháng sau đó.",
          layout: "content",
        },
        {
          id: "s_3",
          title: "2. Just-In-Time (JIT) & Tồn kho Tinh gọn",
          subtitle: "Giảm lãng phí và giải phóng dòng tiền",
          bullets: [
            "Đúng sản phẩm – Đúng số lượng – Đúng thời điểm.",
            "Chuyển từ Push (đẩy hàng) sang Pull (kéo theo đơn thực).",
            "Kết hợp IoT & ERP để kiểm soát tiến độ giao nhận từng giờ.",
          ],
          speakerNotes: "Lưu ý rủi ro của JIT khi đứt gãy logistics toàn cầu: cần kết hợp dự phòng cho linh kiện chiến lược.",
          layout: "content",
        },
        {
          id: "s_4",
          title: "3. VMI & Thực tiễn tại Việt Nam",
          subtitle: "Từ Vinamilk DMS đến Kho Fulfillment TMĐT",
          bullets: [
            "VMI cắt giảm 20–35% chi phí tồn kho nhờ bổ sung hàng tự động.",
            "Vinamilk: ERP kết nối 200.000+ điểm bán kiểm soát date từng ngày.",
            "TMĐT: Kho vệ tinh Micro-Fulfillment giúp giao hàng trong 2–4 giờ.",
          ],
          speakerNotes: "Kết bài bằng thông điệp: Trong kinh tế số, doanh nghiệp cạnh tranh bằng chuỗi cung ứng chứ không còn đơn lẻ từng công ty.",
          layout: "summary",
        },
      ],
      predictedQA: [
        {
          question: "Khi chuỗi cung ứng toàn cầu bị gián đoạn (như dịch bệnh hoặc tắc nghẽn cảng biển), mô hình JIT có còn an toàn không?",
          suggestedAnswer: "Thuần túy JIT sẽ rất dễ tổn thương khi nguồn cung đứt gãy. Do đó các tập đoàn hiện nay dùng mô hình Lai (Hybrid): duy trì JIT cho hàng ổn định nội địa và kết hợp Just-In-Case (tồn kho đệm) cho linh kiện nhập khẩu trọng yếu.",
        },
        {
          question: "Doanh nghiệp vừa và nhỏ (SME) ở Việt Nam ít vốn thì làm sao triển khai VMI?",
          suggestedAnswer: "SME không cần tự xây ERP đắt đỏ mà có thể tận dụng nền tảng SaaS chi phí thấp hoặc đồng bộ dữ liệu bán hàng qua API từ các sàn TMĐT / phần mềm quản lý bán hàng sẵn có.",
        },
        {
          question: "Rủi ro lớn nhất về bảo mật khi chia sẻ dữ liệu POS cho nhà cung cấp trong mô hình VMI là gì?",
          suggestedAnswer: "Rủi ro rò rỉ dữ liệu khách hàng hoặc chiến lược giá cho đối thủ cạnh tranh. Cần ký thỏa thuận NDA chặt chẽ và chỉ chia sẻ dữ liệu tồn kho theo mã SKU đã ẩn danh thông tin người mua.",
        },
        {
          question: "Hiệu ứng mạng lưới trong Kinh tế nền tảng giúp ích gì cho logistics chặng cuối (Last-mile)?",
          suggestedAnswer: "Càng nhiều đơn hàng tập trung trên cùng một tuyến đường, thuật toán gom đơn càng tối ưu lộ trình shipper, giúp giảm chi phí giao mỗi đơn xuống mức cực thấp.",
        },
        {
          question: "Yếu tố nào quyết định thành công khi chuyển đổi số chuỗi cung ứng: Công nghệ hay Con người?",
          suggestedAnswer: "Con người và quy trình chiếm 70%. Nếu nhân viên kho hoặc nhà cung cấp vẫn nhập liệu thủ công chậm trễ, phần mềm ERP hiện đại nhất cũng sẽ cho ra dữ liệu rác (Garbage in, Garbage out).",
        },
      ],
    },
    chatHistory: [
      {
        id: "msg_welcome",
        role: "lumi",
        content:
          "Chào bạn! Mình là **Lumi** — người bạn học cùng môn **Quản trị Chuỗi cung ứng & Kinh tế số**. Bạn thử giải thích giúp mình vì sao mô hình **Just-In-Time (JIT)** lại giúp doanh nghiệp giảm mạnh chi phí tồn kho được không?",
        timestamp: now,
      },
    ],
    stats: {
      quizAttempts: 0,
      cardsReviewed: 0,
    },
  };
}
