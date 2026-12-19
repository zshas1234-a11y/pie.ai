
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "pie.ai — Your AI Assistant",
    template: "%s | pie.ai",
  },
  description:
    "Meet pie.ai, your intelligent AI assistant. Chat, create and explore.",
  applicationName: "pie.ai",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
