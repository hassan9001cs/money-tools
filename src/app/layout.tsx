import type { Metadata } from "next";
import "./globals.css";

// Root shell only: the [lang] layout renders the header/footer. The <html>
// element is rendered here without a locale (static export has no server to
// know it); LangDirSetter in the [lang] layout sets lang/dir in the browser.
export const metadata: Metadata = {
  title: "Money Tools",
  description:
    "Free, interest-free money calculators for freelancers and small businesses.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light">
      <head>
        <meta name="robots" content="noindex, nofollow" />
        {/* Apply the saved theme before first paint (defaults to light). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('money-tools-theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
