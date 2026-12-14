import { EDIOT_EVENT } from "../constant/socketEvent";

export const handleUpdate=(data,socket)=>{
    let room=socket.data.roomId;
    if(!room) return;
    socket.to(room).emit(EDIOT_EVENT.UPDATE,data)
}