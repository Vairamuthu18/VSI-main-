"use client";

import { useFeedback } from "@/contexts/FeedbackContext";

export default function PilotBanner() {
  const { openFeedback } = useFeedback();

  return (
    <div className="bg-[#250B0B]/80 border-b border-[#FF2D2D]/30 px-4 sm:px-8 py-2.5 backdrop-blur-md">
      <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
        <span className="inline-block rounded-full bg-[#FF2D2D] text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 mr-2 align-middle shadow-[0_0_10px_rgba(255,45,45,0.4)]">
          PILOT
        </span>
        Thanks for testing SearchIntel. Please try every feature — generate briefs, run citation analyses, ship tasks — and send feedback via the{" "}
        <button
          type="button"
          onClick={openFeedback}
          className="font-bold text-[#FF2D2D] underline underline-offset-2 decoration-[#FF2D2D]/60 hover:text-[#FF3B3B] hover:decoration-[#FF2D2D] transition-colors cursor-pointer"
          aria-label="Open feedback form"
        >
          Feedback
        </button>{" "}
        button.
      </p>
    </div>
  );
}
