// src/components/LandingBackground.jsx
import React from "react";

export default function LandingBackground() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0 w-full h-full bg-[#e8f7ef] dark:bg-[#15372e]" />
    </div>
  );
}
