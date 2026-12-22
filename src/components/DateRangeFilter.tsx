import React, { useState, useRef, useEffect } from "react";
import { Calendar, X, Clock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Wc } from "../wc/library";

interface DateRangeFilterProps {
  onFilterChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/** Local implementation, used only when the shared web component library cannot be loaded. */
const LocalDateRangeFilter: React.FC<DateRangeFilterProps> = ({
  onFilterChange,
  placeholder = "Filter...",
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [fromTime, setFromTime] = useState("");
  const [toDate, setToDate] = useState("");
  const [toTime, setToTime] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleApply = () => {
    const fromStr = fromDate ? `${fromDate}T${fromTime || "00:00"}:00` : "";
    const toStr = toDate ? `${toDate}T${toTime || "23:59"}:59` : "";

    if (fromStr || toStr) {
      onFilterChange(JSON.stringify({ from: fromStr, to: toStr }));
    } else {
      onFilterChange("");
    }
    setIsOpen(false);
  };

  const handleClear = () => {
    setFromDate("");
    setFromTime("");
    setToDate("");
    setToTime("");
    onFilterChange("");
    setIsOpen(false);
  };

  const isActive = fromDate !== "" || toDate !== "";

  return (
    <div className="relative" ref={containerRef}>
      <div
        className={`w-full flex items-center justify-between cursor-pointer ${className} ${isActive ? "border-brand-medium text-brand-medium" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span
          className={`text-[10px] ${isActive ? "text-brand-medium font-bold" : "text-gray-500"}`}
        >
          {isActive ? "Filtered" : placeholder}
        </span>
        {isActive ? (
          <X
            size={12}
            className="hover:text-red-500 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
          />
        ) : (
          <Calendar size={12} className="text-gray-400" />
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-2 p-4 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] shadow-lg rounded-sm w-[320px] z-[200]"
          >
            <h4 className="text-xs font-bold text-[#161616] dark:text-white mb-4">
              Date & Time
            </h4>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-gray-500 mb-1.5 block">
                  From date
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Calendar
                      size={12}
                      className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-[#1F1F1F] border border-gray-200 dark:border-[#333] rounded-sm h-8 text-xs pl-8 pr-2 focus:outline-none focus:border-brand-medium text-gray-700 dark:text-gray-300 [color-scheme:light] dark:[color-scheme:dark]"
                    />
                  </div>
                  <div className="relative w-24">
                    <Clock
                      size={12}
                      className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="time"
                      value={fromTime}
                      onChange={(e) => setFromTime(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-[#1F1F1F] border border-gray-200 dark:border-[#333] rounded-sm h-8 text-xs pl-7 pr-1 focus:outline-none focus:border-brand-medium text-gray-700 dark:text-gray-300 [color-scheme:light] dark:[color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 mb-1.5 block">
                  To date
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Calendar
                      size={12}
                      className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-[#1F1F1F] border border-gray-200 dark:border-[#333] rounded-sm h-8 text-xs pl-8 pr-2 focus:outline-none focus:border-brand-medium text-gray-700 dark:text-gray-300 [color-scheme:light] dark:[color-scheme:dark]"
                    />
                  </div>
                  <div className="relative w-24">
                    <Clock
                      size={12}
                      className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="time"
                      value={toTime}
                      onChange={(e) => setToTime(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-[#1F1F1F] border border-gray-200 dark:border-[#333] rounded-sm h-8 text-xs pl-7 pr-1 focus:outline-none focus:border-brand-medium text-gray-700 dark:text-gray-300 [color-scheme:light] dark:[color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-gray-100 dark:border-[#333]">
                <button
                  onClick={handleClear}
                  className="flex-1 py-2 text-xs font-bold text-gray-500 hover:text-brand-dark dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#262626] rounded-sm transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={handleApply}
                  className="flex-1 py-2 bg-brand-medium hover:bg-brand-dark text-white rounded-sm text-xs font-bold transition-colors"
                >
                  Apply Filter
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/** DateRangeFilter from the shared web component library, with the local version as fallback. */
export const DateRangeFilter: React.FC<DateRangeFilterProps> = (props) => (
  <Wc name="DateRangeFilter" {...props} fallback={<LocalDateRangeFilter {...props} />} />
);
