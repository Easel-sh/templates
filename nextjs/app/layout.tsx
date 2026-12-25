import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Next.js on Easel",
  description: "A Next.js starter deployed on Easel",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
// bench S1 2026-12-25T07:13:07Z
// bench S2 2026-12-25T07:14:11Z
// bench S3 2026-12-25T07:15:09Z
// bench S4 2026-12-25T07:16:02Z
