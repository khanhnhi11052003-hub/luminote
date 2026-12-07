import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LumiNote — Thắp sáng tri thức | Tải 1 lần, sáng tỏ mọi kiến thức",
  description:
    "Hệ sinh thái học tập thông minh LumiNote: Biên soạn đề cương trích dẫn, Flashcard FSRS, Quiz Bloom, Studio Slide và Gia sư Socratic Lumi.",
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
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Lexend:wght@400;500;600&display=swap"
        />
      </head>
      <body className="antialiased selection:bg-teal-200/70 selection:text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
