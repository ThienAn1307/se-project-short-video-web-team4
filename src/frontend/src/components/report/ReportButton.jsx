"use client";

import { useState } from "react";

/**
 * ReportButton Component
 * Nút để mở dialog báo cáo vi phạm
 */
export default function ReportButton({
  reportedType,
  reportedId,
  reportedTitle,
  className = "",
  variant = "icon", // "icon" | "text" | "full"
}) {
  const [showDialog, setShowDialog] = useState(false);

  // Dynamic import để tránh bundle size lớn
  const handleClick = () => {
    setShowDialog(true);
  };

  const renderButton = () => {
    switch (variant) {
      case "icon":
        return (
          <button
            onClick={handleClick}
            className={`p-2 text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors ${className}`}
            title="Báo cáo vi phạm"
            aria-label="Báo cáo vi phạm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
              />
            </svg>
          </button>
        );

      case "text":
        return (
          <button
            onClick={handleClick}
            className={`px-3 py-1.5 text-sm text-gray-700 hover:text-red-600 hover:bg-red-50 rounded transition-colors ${className}`}
          >
            Báo cáo
          </button>
        );

      case "full":
        return (
          <button
            onClick={handleClick}
            className={`flex items-center gap-2 px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors ${className}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
              />
            </svg>
            Báo cáo vi phạm
          </button>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {renderButton()}

      {/* Lazy load dialog */}
      {showDialog && (
        <LazyReportDialog
          isOpen={showDialog}
          onClose={() => setShowDialog(false)}
          reportedType={reportedType}
          reportedId={reportedId}
          reportedTitle={reportedTitle}
        />
      )}
    </>
  );
}

// Lazy load dialog component
function LazyReportDialog(props) {
  const [Dialog, setDialog] = useState(null);

  // Dynamically import dialog
  if (!Dialog) {
    import("./ReportDialog").then((module) => {
      setDialog(() => module.default);
    });
    return null;
  }

  return <Dialog {...props} />;
}
