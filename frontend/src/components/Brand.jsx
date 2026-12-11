import { APP_NAME } from "../config";

export default function Brand() {
  return (
    <div className="brand">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M14 3v22M3 14h22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M6.5 6.5l15 15M21.5 6.5l-15 15"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span>{APP_NAME}</span>
    </div>
  );
}