import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './pages/HomePage.tsx';
import { RoomPage } from './pages/RoomPage.tsx';
import PeerProvider from './context/PeerProvider.tsx';
import socket from './utils/socket.ts';
import HtmlProvider from './context/Providet.tsx';
import GithubCallback from './lib/auth/GithubCallback.tsx';

function App() {
  return (
    <BrowserRouter>
    <PeerProvider socket={socket}>
      <Routes>
       
        <Route path="/" element={<HomePage />} />
        
        <Route path="/room/:roomId" element={  
          <HtmlProvider>
            <RoomPage />
            </HtmlProvider>} />
        
     
        <Route path="/roo/:roomId" element={<RoomPage />} />
        <Route path="github/callback" element={<GithubCallback/>} />

    
       <Route path="*" element={<Navigate to="/" replace />} />  {/*fall back  */}
      </Routes>
      </PeerProvider>
    </BrowserRouter>
  );
}

export default App;
