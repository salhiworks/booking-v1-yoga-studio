export function Lotus({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M12 21c5 0 9-2.5 9-5-1.6 0-3.1.4-4.5 1 .7-1.1 1.2-2.4 1.5-3.7-1.7.5-3.3 1.6-4.5 3-.1-1.7-.6-3.5-1.5-5-.9 1.5-1.4 3.3-1.5 5-1.2-1.4-2.8-2.5-4.5-3 .3 1.3.8 2.6 1.5 3.7C6.1 16.4 4.6 16 3 16c0 2.5 4 5 9 5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M12 14c1.1-1.7 1.6-3.6 1.5-5.5C13.4 6 12.9 4 12 2c-.9 2-1.4 4-1.5 6.5-.1 1.9.4 3.8 1.5 5.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
