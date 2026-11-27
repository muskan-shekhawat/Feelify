import React from "react";

function FeelifyLogo({ stacked = false }) {
  return (
    <span className={`feelify-lockup ${stacked ? "stacked" : ""}`}>
      <img
        src="/images/feelify-mark.svg"
        alt="Feelify swirl emblem"
        className="feelify-mark-img"
      />
      <span className="feelify-wordmark" aria-label="feelify">
        feel
        <span className="feelify-i-wrap">
          ı
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="feelify-sparkle-dot"
            aria-hidden="true"
          >
            <path d="m12 1 2.7 8.3L23 12l-8.3 2.7L12 23l-2.7-8.3L1 12l8.3-2.7L12 1Z" />
          </svg>
        </span>
        fy
      </span>
    </span>
  );
}

export default FeelifyLogo;
