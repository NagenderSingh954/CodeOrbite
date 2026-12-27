import { Trash } from "lucide-react";
import { useState } from "react";
import Tooltip from "../utils/Tooltip";

interface TerminalLine {
  text: string;
  className?: string;
}

const INITIAL_OUTPUT: TerminalLine[] = [
  {
    text: "Welcome to CodeOrbit - Code Collaboration Platform",
    className: "text-emerald-400 font-semibold",
  },
  {
    text: "---------------------------------",
    className: "text-emerald-400",
  },
  {
    text: "This is a shared terminal. All participants can view the output here.",
  },
  {
    text: "",
  },
  {
    text: "Type your code in the editor and click run.",
  },
  {
    text: "Select language via the dropdown in the bottom right corner.",
  },
];

function Terminal(/*{ output = ["hdhfhuds0","ggfuh"] }*/) {
  const [output, setOutput] = useState<TerminalLine[]>(INITIAL_OUTPUT);

  const clearOutput = () => {
    setOutput([]);
  };

  return (
    <div
      className="relative bg-[#0c0c0c] text-gray-300 
      rounded-lg border border-[#333] overflow-auto
      font-mono h-full px-1 py-1"
    >
      <button
        type="button"
        onClick={clearOutput}
        aria-label="Clear terminal"
        className="absolute top-2 right-2 z-10 cursor-pointer text-gray-400 hover:text-red-500"
      >
        <Tooltip text="Clear" direction="left">
          <Trash size={18} />
        </Tooltip>
      </button>

      {/* Terminal Output */}
      <div className="p-2 pr-9 text-sm space-y-1">
        {output.map((line, index) => (
          <div
            key={index}
            className={`whitespace-pre-wrap ${line.className ?? "text-gray-300"}`}
          >
            {line.text || "\u00A0"}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Terminal;
