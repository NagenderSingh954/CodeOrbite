import { useEffect } from "react";
import { createPortal } from "react-dom";

interface OpenFromGitHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectGitHub?: () => void;
}

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 fill-current"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}

export function OpenFromGitHubModal({
  isOpen,
  onClose,
  onConnectGitHub,
}: OpenFromGitHubModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="open-github-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[540px] max-h-[85vh] w-full max-w-[680px] flex-col justify-between rounded-xl border border-white/10 bg-[#0d0d0d] p-6 text-white shadow-2xl"
      >
        <div>
          <h2
            id="open-github-title"
            className="text-lg font-bold tracking-tight text-white"
          >
            Open from GitHub
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Select a repository, branch, and folder to open your code.
          </p>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="text-sm text-gray-300">
            Please connect to GitHub to open files from your repositories.
          </p>
          <button
            type="button"
            onClick={onConnectGitHub}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#111] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            <GitHubIcon />
            <span>Connect to GitHub</span>
          </button>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-[#27272a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3f3f46]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default OpenFromGitHubModal;
