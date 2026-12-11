import { useState } from "react";

export default function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked by the browser; nothing else to do
    }
  }

  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopy}>
      {copied ? "Copied" : label}
    </button>
  );
}