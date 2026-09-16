import "./globals.css";
import "../styles/prototype.css";

export const metadata = {
  title: "RailRakshak — Unified Block Planning",
  description: "AI-powered automatic block planning for Indian Railways — SIH 2026, PS 26027",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}