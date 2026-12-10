import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Poppins, Source_Serif_4, Space_Grotesk } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CropIntel AI — Advanced Crop Diagnostics & Analytics Platform",
  description: "Secure, high-performance gateway to CropIntel AI. Monitor field health, classify crops, identify plant diseases, and analyze soil parameters using advanced computer vision models.",
  keywords: ["CropIntel AI", "Agriculture AI", "Crop Disease Diagnostics", "Crop Classification", "Smart Farming", "Photosynthesis Prediction"],
  authors: [{ name: "CropIntel AI Team" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${poppins.variable} ${sourceSerif.variable} ${spaceGrotesk.variable} h-full antialiased scroll-smooth`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F8FAF5]">
        {children}
      </body>
    </html>
  );
}

