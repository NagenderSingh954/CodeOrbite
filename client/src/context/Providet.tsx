import { useRef, useState, type ReactNode } from "react";
import HtmlCode from "./code";
import type { editor } from "monaco-editor";

const HtmlProvider = ({ children }: { children: ReactNode }) => {
    const [code, setCode] = useState('')
    const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

    return (
        <HtmlCode.Provider value={{ code, setCode,editorRef }}>
            {children}
        </HtmlCode.Provider>
    )
}

export default HtmlProvider