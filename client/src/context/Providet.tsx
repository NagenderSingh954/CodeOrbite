import { useRef, useState, type ReactNode } from "react";
import HtmlCode from "./code";
import type { editor } from "monaco-editor";

const HtmlProvider = ({ children }: { children: ReactNode }) => {
    const [code, setCode] = useState('')
    const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
    const [notePadView,setNotePadView]=useState<boolean>(true);
    const [terminalView,setTerminalView]=useState<boolean>(true);
    const [liveView,setLiveView]=useState<boolean>(true);
    const [webcampView,setWebcampView]=useState<boolean>(true);

    return (
        <HtmlCode.Provider value={{ code, setCode,editorRef,setNotePadView,setTerminalView,setLiveView,setWebcampView,notePadView,terminalView,liveView,webcampView}}>
            {children}
        </HtmlCode.Provider>
    )
}

export default HtmlProvider