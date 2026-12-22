import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import * as monaco from "monaco-editor";
import { Check, ChevronsUpDown, Search } from "lucide-react";

interface LanguageOption {
  id: string;
  name: string;
  extensions: string[];
}

interface SelectorProps {
  value?: string;
  onChange?: (languageId: string) => void;
  lang?: string;
  setLang?: Dispatch<SetStateAction<string>>;
}

const monacoLanguages: LanguageOption[] = monaco.languages
  .getLanguages()
  .map((lang) => ({
    id: lang.id,
    name: lang.aliases?.[0] || lang.id,
    extensions: lang.extensions ?? [],
  }));

function Selector({ value, onChange, lang, setLang }: SelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [internalValue, setInternalValue] = useState("html");

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedId = value ?? lang ?? internalValue;

  const filteredLanguages = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return monacoLanguages;

    return monacoLanguages.filter(
      (lang) =>
        lang.name.toLowerCase().includes(query) ||
        lang.id.toLowerCase().includes(query) ||
        lang.extensions.some((ext) => ext.toLowerCase().includes(query))
    );
  }, [search]);

  useEffect(() => {
    if (!isOpen) return;

    searchInputRef.current?.focus();

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (languageId: string) => {
    if (value === undefined && lang === undefined) {
      setInternalValue(languageId);
    }
    setLang?.(languageId);
    onChange?.(languageId);
    setIsOpen(false);
    setSearch("");
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      {isOpen && (
        <div
          role="listbox"
          aria-label="Select language"
          className="absolute bottom-full right-0 z-50 mb-2 w-72 overflow-hidden rounded-lg border border-[#333] bg-[#181818] text-white shadow-2xl"
        >
          <div className="flex items-center gap-2 border-b border-[#333] px-3 py-2.5">
            <Search size={16} className="shrink-0 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search languages..."
              className="w-full bg-transparent text-sm text-white placeholder-gray-400 outline-none"
            />
          </div>

          <div className="max-h-72 overflow-y-auto p-1.5">
            {filteredLanguages.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-gray-400">
                No languages found
              </div>
            ) : (
              filteredLanguages.map((lang) => {
                const isSelected = lang.id === selectedId;

                return (
                  <button
                    key={lang.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(lang.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                      isSelected ? "bg-[#2a2a2d]" : "hover:bg-[#2a2a2d]"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-white">
                        {lang.name}
                      </div>
                      {lang.extensions.length > 0 && (
                        <div className="mt-0.5 break-words text-xs text-gray-400">
                          {lang.extensions.join(", ")}
                        </div>
                      )}
                    </div>

                    {isSelected && (
                      <Check size={16} className="shrink-0 text-white" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex cursor-pointer items-center gap-1.5 rounded bg-white/15 px-2.5 py-0.5 text-sm font-medium text-white transition-colors hover:bg-white/25"
      >
        <span>{selectedId}</span>
        <ChevronsUpDown size={14} className="shrink-0 opacity-80" />
      </button>
    </div>
  );
}

export default Selector;