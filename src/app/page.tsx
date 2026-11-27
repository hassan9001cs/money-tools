"use client";

import { useEffect } from "react";

// Bare paths have no locale: the site lives under /{lang}/... (default /en/).
// Static export has no server middleware, so the redirect happens here
// (plus a meta refresh for no-JS visitors).
export default function RootRedirect() {
  useEffect(() => {
    // Relative target: works under the /money-tools basePath on GitHub
    // Pages AND at the domain root once the custom domain is attached.
    window.location.replace("en/");
  }, []);
  return (
    <main className="container" style={{ paddingTop: "3rem" }}>
      <meta httpEquiv="refresh" content="0; url=en/" />
      <h1>Money Tools</h1>
      <p>
        Redirecting to the English site… <a href="en/">Continue to /en/</a>
      </p>
    </main>
  );
}
