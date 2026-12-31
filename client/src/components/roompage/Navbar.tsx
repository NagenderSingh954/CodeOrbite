import React, { useContext, useEffect, useRef, useState } from 'react';
import { Check, Menu } from 'lucide-react';
import { createMenuConfig, useMenuActions } from '../toolbar/menu-config.tsx';
import Run from '../toolbar/Run.tsx';
import RoomAction from '../toolbar/RoomAction.tsx';
import OpenFromGitHubModal from '../toolbar/OpenFromGitHubModal.tsx';
import { getInitialsName } from '../../utils/name.ts';
import socket from '../../utils/socket.ts';
import { useNavigate } from 'react-router-dom';
import HtmlCode from '../../context/code.ts';
import { connectGithub } from '../../lib/auth/auth.ts';


interface NavbarProps {
  onQuickStart?: () => void;
}


export const Navbar: React.FC<NavbarProps> = () => {
const [settings] = useState({
  modKey: "Ctrl",
});
const [userName, setUserName] = useState("")
const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
const mobileMenuRef = useRef<HTMLDivElement>(null);
const navigate=useNavigate()
const {notePadView,terminalView,webcampView,liveView,openGitHubModal,setOpenGitHubModal,setIsGithubConnected}=useContext(HtmlCode)

useEffect(() => {
  if (!mobileMenuOpen) return;

  const handleClickOutside = (event: MouseEvent) => {
    if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
      setMobileMenuOpen(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, [mobileMenuOpen]);
useEffect(() => {
    function checktheconnection(): Promise<boolean> {
        return fetch(`${import.meta.env.VITE_SERVER_URL}/github/status`, {
            credentials: "include"
        })
        .then((res) => {
            if (!res.ok) {
                throw new Error("Failed to check GitHub status");
            }

            return res.json();
        })
        .then((data) => data.connected);
    }

    checktheconnection()
        .then((gitStatus) => {
            setIsGithubConnected(gitStatus);
        })
        .catch((error) => {
            console.error(error);
        });

}, []);


const menuButton = createMenuConfig(
  settings.modKey,
  notePadView,
  terminalView,
 webcampView,
 liveView
);
useEffect(()=>{
  let rawName=sessionStorage.getItem("devmeet_name")||"US"
 setUserName( getInitialsName(rawName));
},[])
const leaveRoom=()=>{
     socket.disconnect();
     localStorage.clear();
     sessionStorage.clear();
      navigate('/')
  }

  const {handleActions}=useMenuActions()
const onConnectGitHub=()=>{
    connectGithub()
}



  return (
    <nav className='relative z-40 h-10 shrink-0 flex items-center px-2 sm:px-3 bg-[#3c3c3c] justify-between gap-2'>
      <div ref={mobileMenuRef} className="relative flex items-center ">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(prev => !prev)}
          className="md:hidden rounded p-1.5 text-white hover:bg-white/10"
        >
          <Menu className="size-4" />
        </button>

        {mobileMenuOpen && (
          <div className="md:hidden absolute left-0 top-full z-50 mt-1 w-40 rounded-md border border-gray-700 bg-[#252526] py-1 shadow-xl">
            {menuButton.map((e) => (
              <button
                key={e.label}
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full px-3 py-1.5 text-left text-sm text-gray-200 hover:bg-white/10"
              >
                {e.label}
              </button>
            ))}
          </div>
        )}

        <div className="hidden md:flex items-center absolute">
          {menuButton.map((e)=>(
            <div key={e.label} className='relative group'>
            <button  className='text-sm p-2 hover:bg-white/10 rounded'>{e.label}</button>
            <div className='hidden group-hover:block  absolute w-max min-w-[180px] max-w-[400px] top-[100%] left-0 z-50 bg-[#171717] text-white p-2 rounded-xl'>
              {e.items.map((item)=>
              item=="separator"?(
                <hr className="my-1 border-white/10" />
              ):(
                <button 
                key={item.label} 
                onClick={()=>handleActions(item.action)}
                className='flex flex-row p-2 hover:bg-white/10 items-center w-full text-[14px]'>
               
                  <p>{item.icon}</p>
                <p className='mr-2'>{item.label}</p>
                <p className='ml-auto text-[#767575]'>{item.shortcut}</p>
                 {item.checked && <Check/>}
                </button>
               
              ))}
            </div>
              </div>
          ))}
        </div>
      </div>
      <div className="shrink-0 absolute left-1/2 -translate-x-1/2 z-50">
          <Run/>
      </div>
      <div className='h-full shrink-0'>
          <RoomAction name={userName} onLeave={leaveRoom}/>
      </div>
      <OpenFromGitHubModal
        isOpen={openGitHubModal}
        onClose={() => setOpenGitHubModal(false)}
        onConnectGitHub={onConnectGitHub}
      />
    </nav>
  );
};
