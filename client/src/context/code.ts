import { createContext, type Dispatch, type SetStateAction } from "react";

export interface HtmlCodeContextType {
    code: string;
    setCode: Dispatch<SetStateAction<string>>;
}

const HtmlCode = createContext<HtmlCodeContextType>({
    code: "",
    setCode: () => {},
});

export default HtmlCode;