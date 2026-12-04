import type { Metadata } from "next";
import "./globals.css";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { SmoothScroll } from "@/components/providers/SmoothScroll";

export const metadata: Metadata = {
  metadataBase: new URL("https://batofoundation.org"),

  title: {
    default: "BATO Foundation — Building Access to Technology & Opportunities",
    template: "%s | BATO Foundation",
  },

  description:
    "BATO Foundation brings coding, robotics, AI and STEM education to underserved communities across Nepal — building pathways from technology to opportunity.",

  keywords: [
    "BATO Foundation",
    "STEM education Nepal",
    "robotics Nepal",
    "coding for children Nepal",
    "digital literacy",
    "nonprofit Nepal",
    "AI education",
  ],

  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    shortcut: "/icon.png",
    apple: "/icon.png",
  },

  openGraph: {
    title: "BATO Foundation — Building Access to Technology & Opportunities",
    description:
      "Building Access to Technology and Opportunities across Nepal.",
    type: "website",
    locale: "en_US",
    siteName: "BATO Foundation",
    url: "https://batofoundation.org",
  },

  twitter: {
    card: "summary_large_image",
    title: "BATO Foundation",
    description:
      "Building Access to Technology and Opportunities across Nepal.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        {/* Primary Font: Google Sans Flex */}
        <link
          href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,100..1000&display=swap"
          rel="stylesheet"
        />

        {/* Secondary Font: Google Sans */}
        <link
          href="https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&display=swap"
          rel="stylesheet"
        />
      </head>

      <body className="relative antialiased">
        <SmoothScroll>
          <div className="grain" aria-hidden="true" />

          <ScrollProgress />

          <Navbar />

          <main id="main-content">{children}</main>

          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
