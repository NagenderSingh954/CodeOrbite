import { useContext, useEffect, useRef, useState } from 'react'

import Editor from '@monaco-editor/react';
import HtmlCode from '../../context/code';
import socket from '../../utils/socket';
import { EDIOT_EVENT } from '../../constent/socketEvent';



function MonacoEditor({line,setLine,col,setCol}) {
  const editorRef = useRef<any>(null);
  const isRemoteUpdate = useRef(false);
  const [defaultCode, setDefaultCode] = useState(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
</head>
<body>

</body>
</html>`)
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
    
    editor.onDidChangeCursorPosition((e) => {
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
  


  return (
    <>
    {/* <button onClick={showValue}>Show value</button> */}
      <Editor
        height="100%"
        defaultLanguage='html'
        defaultValue={defaultCode}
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