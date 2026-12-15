import type { Metadata, Viewport } from "next";
import { Inter, Nunito, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider, themeScript } from "@/components/theme-provider";
import { TimeMachineScroll } from "@/components/TimeMachineScroll";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "StockSage · AI Stock Research for Indian Investors",
  description:
    "StockSage — ask our AI sage anything about Indian stocks. Live NSE/BSE data, instant analysis, and a multi-agent investment committee. 100% free.",
};

export const viewport: Viewport = {
  themeColor: "#02634d",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${nunito.variable} ${jetbrains.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <TimeMachineScroll />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
