import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { setUserinfo } from "./reduxStore/slices/auth-slice";
import { apiJson } from "../services/apiJson";
import { setGroupIds, setGroupinfo } from "./reduxStore/slices/group-slice";

import { setSocketRef } from "./reduxStore/slices/socketInfo";
import { io } from "socket.io-client";
import VideoPlayer from "./pages/Test";


export async function getgroupData(userId, dispatch, socket) {
  const { data } = await apiJson.post(`/api/v1/getGroupinfo`, { userId });
  dispatch(setGroupinfo(data.data));
  const groupIds = data.data.map((group) => group.groupId);
  dispatch(setGroupIds(groupIds));
  socket.emit("join-groups", groupIds);
}

export async function gettingData(dispatch, navigate, location, socket) {
  if (!localStorage.getItem("token")) {
    navigate("/auth");
    return;
  }

  try {
    const { data } = await apiJson.get(`/api/v1/getUserInfo`);
    if (!data.data.profileSetup) {
      navigate("/profile");
      return;
    }
    dispatch(setUserinfo(data.data));
    if (!socket.connected) socket.connect();
    await getgroupData(data.data.userId, dispatch, socket);
    if (["/", "/auth", "/profile"].includes(location.pathname)) navigate("/chat");
  } catch (error) {
    if (error.response?.status !== 401) throw error;
    localStorage.removeItem("token");
    socket.disconnect();
    navigate("/auth");
  }
}

function App() {
  //way to get the userinfo from redux store
  // const userdata = useSelector((state) => state.auth.userinfo);
  //   console.log(userdata);
  
  const socket = useRef(null); // Use useRef to store the socket instance
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    socket.current = io(import.meta.env.VITE_BASE_URL, {
      transports: ['websocket'],
      autoConnect: false,
      auth: (callback) => callback({ token: localStorage.getItem("token") }),
      path: '/socket.io',
      withCredentials:true
    }); // Initialize socket connection
    dispatch(setSocketRef(socket.current))
    gettingData(dispatch, navigate, location, socket.current).catch(() => navigate("/auth"));
    return ()=>{
      socket.current.disconnect(() => {
        console.log("Disconnected from server");
      });
    }

  }, []);

  useEffect(() => {
    document.title = ({ "/auth": "Sign in", "/chat": "Chats", "/profile": "Profile" })[location.pathname] ? (({ "/auth": "Sign in", "/chat": "Chats", "/profile": "Profile" })[location.pathname] + " | ChatterSphere") : "ChatterSphere | Real-Time Communication";
    document.querySelector('meta[name=robots]')?.setAttribute("content", "noindex, nofollow");
  }, [location.pathname]);

  return (
    <>
      <Routes path="/">
        <Route path="/auth" element={<Auth />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/chat" element={<Chat />} />

        <Route path="/videoplayer" element={<VideoPlayer />} />

    
      </Routes>
    </>
  );
}

export default App;
