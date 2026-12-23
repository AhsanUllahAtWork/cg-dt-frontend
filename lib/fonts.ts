import { Google_Sans } from "next/font/google";

/** The only typeface in the app; `--font-sans` also backs the monospace utilities in `app/globals.css`. */
export const googleSans = Google_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  adjustFontFallback: false,
  fallback: ["system-ui", "Arial", "sans-serif"],
});
