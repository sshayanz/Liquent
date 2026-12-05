import art from "../assets/liquent-wordmark.svg?raw";

// The drawing's ids (face, rim, edge…) are plain words a page may use too.
const drawing = art.replace(/(id="|url\(#|href="#)/g, "$1wordmark-");

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={className ? `wordmark ${className}` : "wordmark"}
      role="img"
      aria-label="Liquent"
      dangerouslySetInnerHTML={{ __html: drawing }}
    />
  );
}
