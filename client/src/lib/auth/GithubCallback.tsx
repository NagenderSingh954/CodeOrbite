import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const GithubCallback = () => {
    const navigate = useNavigate();
  
    useEffect(() => {
        const roomId = sessionStorage.getItem("roomId");

        console.log("Room ID:", roomId);

        if (roomId) {
            navigate(`/room/${roomId}`, { replace: true });
        } else {
            navigate("/hell", { replace: true });
        }

    }, [navigate]);

    return <div>Connecting GitHub...</div>;
};

export default GithubCallback;