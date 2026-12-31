import {
    createContext,
    type Dispatch,
    type RefObject,
    type SetStateAction
} from "react";

import type { editor } from "monaco-editor";

export interface HtmlCodeContextType {
    code: string;
    setCode: Dispatch<SetStateAction<string>>;
    editorRef: RefObject<editor.IStandaloneCodeEditor | null>;

    notePadView: boolean;
    setNotePadView: Dispatch<SetStateAction<boolean>>;

    terminalView: boolean;
    setTerminalView: Dispatch<SetStateAction<boolean>>;

    liveView: boolean;
    setLiveView: Dispatch<SetStateAction<boolean>>;

    webcampView: boolean;
    setWebcampView: Dispatch<SetStateAction<boolean>>;

    openGitHubModal: boolean;
    setOpenGitHubModal: Dispatch<SetStateAction<boolean>>;
    isGithubConnected:boolean,
    setIsGithubConnected:Dispatch<SetStateAction<boolean>>
}

const HtmlCode = createContext<HtmlCodeContextType>({
    code: "",
    setCode: () => {},
    editorRef: { current: null },

    notePadView: true,
    setNotePadView: () => {},

    terminalView: true,
    setTerminalView: () => {},

    liveView: true,
    setLiveView: () => {},

    webcampView: true,
    setWebcampView: () => {},

    openGitHubModal: false,
    setOpenGitHubModal: () => {},
    isGithubConnected:false,
    setIsGithubConnected:()=>{}
});

export default HtmlCode;