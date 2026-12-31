export default function Brand() {
  return (
    <div className="brand" aria-label="Writely">
      <svg
        className="brand-mark"
        viewBox="0 0 36 36"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="11" fill="#0F8A68" />
        <path
          d="M9.5 11.5 13.1 24l4.9-9.2 4.9 9.2 3.6-12.5"
          fill="none"
          stroke="#fff"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="26.5" cy="9.5" r="2" fill="#9FE8CE" />
      </svg>
      <span className="brand-word">
        writely<span className="brand-dot">.</span>
      </span>
    </div>
  );
}
