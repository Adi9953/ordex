"use client"; // error boundaries must be client components

import { useEffect } from "react";

// Replaces the root layout when the root layout itself crashes, so it must
// render its own <html>/<body> and can't use global styles (Tailwind) —
// styles are inline on purpose.
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error); // server side: matched via digest in onRequestError logs
  }, [error]);

  const message = error instanceof Error ? error.message : String(error);

  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <h1 style={{ fontSize: "24px", fontWeight: 600, margin: 0 }}>
          Something went wrong
        </h1>
        <p style={{ fontSize: "14px", color: "#737373", margin: 0 }}>
          {message}
        </p>
        <button
          type="button"
          onClick={() => retry()}
          style={{
            marginTop: "8px",
            borderRadius: "6px",
            border: "1px solid #d4d4d4",
            padding: "8px 16px",
            fontSize: "14px",
            background: "transparent",
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
