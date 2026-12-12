import { NOTE_EVENTS } from "../constant/socketEvent";

export function handleNoteEmit(spell,socket){
    let roomId=socket.data.roomId;
    if(!roomId) return;
    socket.to(roomId).emit(NOTE_EVENTS.SENDNOTE,spell)
}