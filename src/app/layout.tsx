import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "LumiNote — Thắp sáng tri thức | Nền tảng học tập thông minh tích hợp AI",
  description:
    "Hệ sinh thái giáo dục thông minh LumiNote kết nối Sinh viên – Giảng viên – Phụ huynh: chuyển đổi tài liệu thành Đề cương trích dẫn, Flashcard FSRS, Quiz Bloom, Mindmap, Podcast & Slide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="antialiased selection:bg-[#F4F0FF] selection:text-[#6C55C7]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
