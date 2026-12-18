import type { Metadata } from "next";
import type { ReactNode } from "react";
import AuthGuard from "@/components/AuthGuard";
import Providers from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "LinkedIn Clone",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <AuthGuard>{children}</AuthGuard>
        </Providers>
      </body>
    </html>
  );
}
