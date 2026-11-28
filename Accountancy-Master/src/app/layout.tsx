import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { DeviceSettingsProvider } from "@/app-state/DeviceSettings";
import { ProgressProvider } from "@/app-state/ProgressProvider";
import { ServiceWorker } from "@/app-state/ServiceWorker";
import { StoreProvider } from "@/app-state/StoreProvider";
import { THEME_SCRIPT } from "@/app-state/themeScript";
import { APP_DESCRIPTION } from "@/content/topicCourses";
import "./globals.css";

// The Commerce Study Hub's fonts, so the app reads as part of the hub (site/app.css uses the same three).
const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  // The address the site is served from: what links shared from it (and its picture, opengraph-image.png) point to.
  metadataBase: new URL("https://smacacademy.github.io"),
  title: "Accountancy Learning App · Commerce Study Hub",
  description: APP_DESCRIPTION,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Same ink blue as --color-primary in globals.css (a meta tag cannot read a CSS variable).
  themeColor: "#2747a6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${bricolage.variable} ${plexMono.variable} h-full antialiased`}
      // The theme script below sets data-theme on this element before React hydrates it.
      suppressHydrationWarning
    >
      <head>
        {/* The learner's colour theme, before anything is painted (app-state/theme.ts). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ServiceWorker />
        <DeviceSettingsProvider>
          <StoreProvider>
            <ProgressProvider>
              {children}
            </ProgressProvider>
          </StoreProvider>
        </DeviceSettingsProvider>
      </body>
    </html>
  );
}
