import type { Dispatch, SetStateAction } from 'react';
import { Languages } from 'lucide-react'
import Selector from '../utils/Selector';

interface FooterProps {
    line: number;
    col: number;
    lang: string;
    setLang: Dispatch<SetStateAction<string>>;
}

function Footer({ line, col, lang, setLang }: FooterProps) {
    
    return (
        <div className='h-5 bg-[#2678ca] relative'>
            <div className='absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2'>
                <Languages size={17} className="text-white" />

                <span className='text-sm text-white'>
                    Language:
                </span>
                <div>
                 <Selector lang={lang} setLang={setLang}/>
                </div>
                <div className='text-sm'>
                    <span>Ln {line},Col {col}</span>
                </div>
            </div>

        </div>
    )
}

export default Footer