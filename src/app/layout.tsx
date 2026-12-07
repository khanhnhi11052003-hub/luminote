import type { Metadata } from "next";
import { Be_Vietnam_Pro, Lexend, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const lexend = Lexend({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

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
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${lexend.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased selection:bg-teal-200/70 selection:text-[#1E3A5F]">
        {children}
      </body>
    </html>
  );
}
