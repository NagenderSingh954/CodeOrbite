import { createContext, type Dispatch, type RefObject, type SetStateAction } from "react";
import type { editor } from "monaco-editor";

export interface HtmlCodeContextType {
    code: string;
    setCode: Dispatch<SetStateAction<string>>;
    editorRef:RefObject<editor.IStandaloneCodeEditor | null>
}

const HtmlCode = createContext<HtmlCodeContextType>({
    code: "",
    setCode: () => {},
    editorRef:{current:null}
});

export default HtmlCode;