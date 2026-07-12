"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <main className="recovery-page">
          <div className="recovery-mark">L</div>
          <p>LOOMSTAY</p>
          <h1>Let’s get you back to your stay.</h1>
          <span>The experience had trouble loading. Please refresh and try again.</span>
          <button onClick={() => reset()}>Reload Loomstay</button>
        </main>
      </body>
    </html>
  );
}
