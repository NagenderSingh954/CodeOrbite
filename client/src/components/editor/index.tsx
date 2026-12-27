import {
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react'

import Editor from '@monaco-editor/react';
import HtmlCode from '../../context/code';
import socket from '../../utils/socket';
import { EDIOT_EVENT } from '../../constent/socketEvent';

interface MonacoEditorProps {
  setLine: Dispatch<SetStateAction<number>>;
  setCol: Dispatch<SetStateAction<number>>;
  lang: string;
}

function MonacoEditor({ setLine, setCol, lang }: MonacoEditorProps) {

  const { editorRef } = useContext(HtmlCode);
  const isRemoteUpdate = useRef(false);
const getDefaultCode = (lang: string) => {
    if (lang === 'html') {
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
</head>
<body>

</body>
</html>`;
    }

    if (lang === 'javascript') return '// Write JavaScript here';
    if (lang === 'python') return '# Write Python here';

    return '';
};

const [defaultCode, setDefaultCode] = useState(() => getDefaultCode(lang));
    const {setCode}=useContext(HtmlCode)

  function handleEditorDidMount(editor: any) {
    editorRef.current = editor;
    editor.onDidChangeModelContent((e: any)=>{
      if(isRemoteUpdate.current) return;
      socket.emit(EDIOT_EVENT.UPDATE,e.changes)
      e.changes.forEach((change: any) => {
            console.log({
                text: change.text,
                range: change.range,
                rangeLength: change.rangeLength,
                rangeOffset: change.rangeOffset
            });
        });
    })
    
    editor.onDidChangeCursorPosition((e: { position: { lineNumber: number; column: number } }) => {
      setLine(e.position.lineNumber)
      setCol(e.position.column)
        console.log("Line:", e.position.lineNumber);
        console.log("Column:", e.position.column);
    });
  }
  function handleEditorChange(value: string | undefined){
    setCode(value ?? '')
  
  }
  
  useEffect(()=>{
    let handleUpdate=(data: any)=>{

      const editor=editorRef.current;
      if(!editor) return 
      isRemoteUpdate.current=true

      try {
         editor.executeEdits(
          "remote-user",
          [{
            range: data.range,
            text: data.text
        }]
      );
      } finally{
          isRemoteUpdate.current=false

      }


    }
    let handleInitialCode=(data: { code: string })=>{
      //data in obj 
      setDefaultCode(data.code)
    }
    socket.on(EDIOT_EVENT.UPDATE,handleUpdate)
    socket.on(EDIOT_EVENT.NEWJOINEECODE,handleInitialCode)

    return ()=>{
      socket.off(EDIOT_EVENT.UPDATE,handleUpdate)
      socket.off(EDIOT_EVENT.NEWJOINEECODE,handleInitialCode)
    }
  },[])
  useEffect(() => {
    setDefaultCode(getDefaultCode(lang));
}, [lang]);
  


  return (
    <>
    {/* <button onClick={showValue}>Show value</button> */}
      <Editor
        height="100%"
        defaultLanguage={lang}
        language={lang}
        value={defaultCode}
        onMount={handleEditorDidMount}
        onChange={handleEditorChange}
        theme='vs-dark'
        options={{
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
          tabCompletion: "on",
          wordBasedSuggestions: "allDocuments",
          minimap: { enabled: false },
          autoClosingBrackets: "always",
          autoClosingQuotes: "always",
          autoClosingOvertype: "always",
          formatOnPaste: true,
          formatOnType: true,


          automaticLayout: true,
          wordWrap: "on",
          
        }}
      />

    </>
  )
}

export default MonacoEditor