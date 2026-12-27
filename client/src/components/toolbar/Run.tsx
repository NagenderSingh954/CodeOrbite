import { useState } from 'react'
import { Play, ChevronDown } from "lucide-react";

import clsx from 'clsx';
import Tooltip from '../../utils/Tooltip';
import InputOps from './InputOps';


export default function Run() {
  const [isRunning] = useState<boolean>(false);
  const [inputDialog, setInputDialog] = useState<boolean>(false)

  const handledialog = () => {
    setInputDialog(prev => !prev)
  }

  // const runfunction =()=>{}
  // const dialogOpenFunctin here 

  return (
    <div className='relative z-50 overflow-visible'>
      <button className={clsx(
        "hover:opacity-90! disabled:opacity-50! h-7 rounded-r-none bg-(--toolbar-accent) px-2 py-0 text-sm font-bold transition-opacity hover:bg-[#235d97] rounded-md ",
        isRunning && "bg-red-600 hover:bg-red-700",
        "bg-[#2678ca] "
      )}>
        <Play aria-hidden="true"
          className="mr-1 size-4 fill-white inline"></Play>
        <span className='hidden sm:inline'>Run Code</span>
        <span className='inline sm:hidden'>Run</span>
      </button>
      <Tooltip text='Add program arguments and input' direction='bottom'> 
        <button
        onClick={handledialog}
        aria-label="Program arguments and input"
        className={clsx(
          "hover:!opacity-80 disabled:!opacity-50 relative size-7 rounded-l-none border-l border-l-[color:var(--panel-text-accent)]  transition-opacity hover:bg-[#235d97] hover:text-[color:var(--panel-text-accent)] bg-[#2678ca] rounded-md font-bold top-[0.5px] ",

        )}>
        <ChevronDown aria-hidden="true"
          className="mr-0 size-4  sm:mr-1 inline  "></ChevronDown>
      </button>
        <InputOps {...{inputDialog}}/>
      </Tooltip>
     
    </div>
  )
}
