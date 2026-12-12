import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Kemisto | Your neighbourhood pharmacy",
  robots: { index: true, follow: true },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
