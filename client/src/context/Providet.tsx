import { useState, type ReactNode } from "react";
import HtmlCode from "./code";

const HtmlProvider = ({ children }: { children: ReactNode }) => {
    const [code, setCode] = useState('')
    return (
        <HtmlCode.Provider value={{ code, setCode }}>
            {children}
        </HtmlCode.Provider>
    )
}

export default HtmlProvider