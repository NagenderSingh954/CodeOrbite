import { useContext, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { GitBranch, Lock, Globe, Search, RefreshCw, CheckLine, ArrowBigDown, ArrowDown, ChevronsDown, ChevronDown, ChevronUp } from "lucide-react";
import HtmlCode from "../../context/code";

interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url?: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  private: boolean;
  default_branch: string;
  language: string | null;
  updated_at?: string;
}

interface OpenFromGitHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectGitHub?: () => void;
  onSelectRepo?: (repo: GitHubRepo) => void;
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
  onSelectRepo,
}: OpenFromGitHubModalProps) {
  const { isGithubConnected, setIsGithubConnected } = useContext(HtmlCode);

  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [search, setSearch] = useState("");
  const [selectedRepoId, setSelectedRepoId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [repoContent,setRepoContent]=useState<any[]>([])
  const [openIds,setOpenIds]=useState<number[]>([])
  const [branch,setBranch]=useState([])

  useEffect(() => {
    if (!isOpen || !isGithubConnected) return;

    const controller = new AbortController();
    let active = true;

    const loadGitHubData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [userRes, repoRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_SERVER_URL}/github/user`, {
            credentials: "include",
            signal: controller.signal,
          }),
          fetch(`${import.meta.env.VITE_SERVER_URL}/github/repo`, {
            credentials: "include",
            signal: controller.signal,
          }),
        ]);


        if (userRes.status === 401 || repoRes.status === 401 || repoRes.status === 404) {
          if (active) {
            setIsGithubConnected(false);
            setUser(null);
            setRepos([]);
          }
          return;
        }

        if (!userRes.ok || !repoRes.ok) {
          throw new Error("Failed to load GitHub data");
        }

        const [userPayload, repoPayload] = await Promise.all([
          userRes.json(),
          repoRes.json(),
        ]);

        if (!active) return;

        setUser(userPayload.data ?? null);
        setRepos(Array.isArray(repoPayload.data) ? repoPayload.data : []);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to fetch repositories"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadGitHubData();

    return () => {
      active = false;
      controller.abort();
    };
  }, [isOpen, isGithubConnected, setIsGithubConnected, reloadCount]);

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

  const filteredRepos = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return repos;

    return repos.filter(
      (repo) =>
        repo.name.toLowerCase().includes(query) ||
        repo.full_name.toLowerCase().includes(query) ||
        (repo.description?.toLowerCase().includes(query) ?? false)
    );
  }, [repos, search]);



  const getRepoBranch=async(id)=>{

    //get the bracj iis exist the exite the fucnntion 
      setOpenIds(prev=>
        prev.includes(id)?
        prev.filter(item=>item!=id)
        :[...prev,id]
      )

      if(!openIds.includes(id)){
        return;
      }
      let owner:string=user?.login;
      let selectedrepo=repos.find(item => item.id === id);
      let repo=selectedRepoId?.full_name;

      const fetchingContent=await fetch(
        `${import.meta.env.VITE_SERVER_URL}/github/repo/branches?${new URLSearchParams({
          owner,
          repo
        })}`
        , {
            credentials: "include",
          })
       const data=await fetchingContent.json
       setBranch(pre=>[...pre,data]) 
       console.log(branch)
    
  }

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
        className="flex h-[560px] max-h-[85vh] w-full max-w-[680px] flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0d0d0d] p-6 text-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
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

          {isGithubConnected && user && (
            <div className="flex shrink-0 items-center gap-2.5 rounded-lg border border-white/10 bg-[#161618] px-3 py-1.5">
              <img
                src={user.avatar_url}
                alt={user.login}
                className="size-7 rounded-full border border-white/15 object-cover"
              />
              <div className="min-w-0 text-left">
                <p className="truncate text-xs font-semibold text-white">
                  {user.name || user.login}
                </p>
                <p className="truncate text-[11px] text-gray-400">
                  @{user.login}
                </p>
              </div>
            </div>
          )}
        </div>

        {!isGithubConnected ? (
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
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#161618] px-3 py-2 focus-within:border-white/25">
              <Search className="size-4 shrink-0 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search repositories..."
                className="w-full bg-transparent text-sm text-white placeholder-gray-400 outline-none"
              />
              <button
                type="button"
                onClick={() => setReloadCount((c) => c + 1)}
                title="Refresh repositories"
                aria-label="Refresh repositories"
                className="cursor-pointer rounded p-1 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>  {/*it is for the search */}

            <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-white/10 bg-[#111] p-1.5">
              {loading ? (
                <div className="flex h-full items-center justify-center text-sm text-gray-400">
                  Loading repositories...
                </div>
              ) : error ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
                  <p className="text-sm text-red-400">{error}</p>
                  <button
                    type="button"
                    onClick={() => setReloadCount((c) => c + 1)}
                    className="cursor-pointer rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredRepos.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-gray-400">
                  {repos.length === 0
                    ? "No repositories found."
                    : "No repositories match your search."}
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredRepos.map((repo) => {
                    const isSelected = selectedRepoId === repo.id;

                    return (
                      <>
                      <button
                        key={repo.id}
                        type="button"
                        onClick={() => {
                          setSelectedRepoId(repo.id);
                          onSelectRepo?.(repo);
                        }}
                        className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                          isSelected
                            ? "bg-white/15 ring-1 ring-white/25"
                            : "hover:bg-white/5"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-white">
                              {repo.name}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-gray-300">
                              {repo.private ? (
                                <>
                                  <Lock className="size-2.5" />
                                  Private
                                </>
                              ) : (
                                <>
                                  <Globe className="size-2.5" />
                                  Public
                                </>
                              )}
                            </span>
                          </div>
                          {repo.description && (
                            <p className="mt-1 truncate text-xs text-gray-400">
                              {repo.description}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-3 text-xs text-gray-400">
                          {repo.language && (
                            <span className="rounded bg-white/5 px-2 py-0.5 text-[11px] text-gray-300">
                              {repo.language}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <GitBranch className="size-3" />
                            {repo.default_branch}
                          </span>
                        </div>
                        <div>

                       
                        <button onClick={()=>getRepoBranch(repo.id)}>
                          {openIds.includes(repo.id)?<ChevronDown/>:<ChevronUp/>}
                        </button>
                         </div>
                      </button>
                          {openIds.includes(repo.id)?
                            <div className="">
                              hello
                            </div>
                          :''}
                      </>

                    );
                  })}
                  
                </div>
                
              )}
              
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2">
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
