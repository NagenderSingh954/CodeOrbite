
interface ChildProps {
  inputDialog: boolean;
}

function InputOps({inputDialog}:ChildProps) {
  return (
    <>
     <div   className={`absolute bg-[#171717] p-3 top-[120%]
    rounded-xl text-white text-sm w-90 font-medium space-y-2
    transition-all duration-300 ease-out left-0
    ${
      inputDialog
        ? "opacity-100 visible translate-y-0"
        : "opacity-0 invisible -translate-y-2"
    }`}>
        <div className='space-y-1'>
          <p>Program Arguments</p>
          <textarea name="args" id="" placeholder='Enter each argument on new line...'
            className='border rounded-2xl border-amber-50 w-full p-2 min-h-30 '
          ></textarea>
        </div>
        <div className='space-y-1'>
          <p>Program Input (stdin)</p>
          <textarea name="args" id="" placeholder='Enter each Input on new line...'
            className='border rounded-2xl border-amber-50 w-full p-2 min-h-30'
          ></textarea>
        </div>
        <div className='text-[#676767]'>
          <p>Example:</p>
         <p> input1</p>
         <p> 42 Tokyo</p>
          <p> 1 2 3</p>
        </div>
      </div>
    </>
  )
}

export default InputOps