import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

import { NavHeaderPart, NavBodyPart } from "./components/Navbar/Navbar";
import LayoutShell from "./components/LayoutShell/LayoutShell";
// import WaveBackground from "./components/WaveBackground/WaveBackground";

const arialNarrow = localFont({
  src: "../public/fonts/arialnarrow.woff2",
  variable: "--font-arial-narrow",
  display: "swap",
});

const times = localFont({
  src: "../public/fonts/times.woff2",
  variable: "--font-times",
  display: "swap",
});

export const metadata: Metadata = {
  title: "stuutzer.com",
  description: "Portfolio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${arialNarrow.variable} ${times.variable}`}>
      <body>
        {/* <WaveBackground /> */}
        <LayoutShell navHeader={<NavHeaderPart />} navBody={<NavBodyPart />}>
          {children}
        </LayoutShell>
      </body>
    </html>
  );
}
