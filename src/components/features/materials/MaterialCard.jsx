// MaterialCard component for displaying materials with icons, names, and amounts
import { useState } from "react";
import { motion } from "motion/react";
import { showFallbackIcon } from "../../../utilities/imageFallback.js";
import {
  displayAmount,
  formatAmount,
  isMaterialDone,
} from "../../../utilities/materials.js";

function MaterialCard({ name, icon, amount, type = "Material" }) {
  // State to handle card expansion
  const [isExpanded, setIsExpanded] = useState(false);

  // Done once nothing more is needed; the shown amount never goes below 0
  const isDone = isMaterialDone(amount);
  const shownAmount = displayAmount(amount);

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.1 }}
      className={`flex cursor-pointer items-center gap-4 rounded-xl border p-3 transition-all duration-300 ${
        isDone
          ? "border-white/5 bg-black/20 opacity-30 grayscale"
          : "border-white/10 bg-white/5 shadow-lg shadow-black/20"
      } `}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      {/* Icon with a subtle background glow if active */}
      <div className="relative flex-shrink-0">
        <img
          className="h-10 w-10 rounded-full"
          alt={name}
          src={icon}
          onError={showFallbackIcon}
        />
      </div>

      <div className="flex min-w-0 flex-col">
        <span className="text-[10px] font-bold uppercase tracking-tighter text-gray-500">
          {type}
        </span>
        <span
          className={`${!isExpanded ? "truncate" : ""} text-[0.875rem] font-medium leading-tight text-white`}
        >
          {name}
        </span>
      </div>

      <div
        className={`ml-auto font-mono text-[1.125rem] font-bold ${isDone ? "text-gray-500" : "text-cyan-500"}`}
        // The exact number on hover, when the card shows the short form
        title={shownAmount.toLocaleString("en-US")}
      >
        {formatAmount(shownAmount)}
      </div>
    </motion.div>
  );
}

export default MaterialCard;
