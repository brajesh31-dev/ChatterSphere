import { Avatar } from "@mui/material";
import PropTypes from "prop-types";

import VideoCallIcon from "@mui/icons-material/VideoCall";
import {
  setCallMade, setCallEnd, setIncommingPeerInstance,
  setMyVideoStream,
  setOtherVideoStream,
} from "../reduxStore/slices/call-slice";
import { useDispatch, useSelector } from "react-redux";

const UserBar = ({ group }) => {
  const dispatch = useDispatch();
  const socket = useSelector((state) => state.socket.socketRef);
  const remotePeerIdList = useSelector((state) => state.call.remotePeerIdList);
  const peer = useSelector((state) => state.call.peer);
  const groupId = useSelector((state) => state.socket.groupId);
    // function to make a call using webrtc
  const remotePeer = remotePeerIdList?.find((entry) => entry.groupId === groupId);
  const call = async () => {
    if (!remotePeer || !peer || !navigator.mediaDevices) return;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const connection = peer.call(remotePeer.peerId, stream);
      if (!connection) throw new Error("Peer connection unavailable");
      connection.on("stream", (remoteStream) => dispatch(setOtherVideoStream(remoteStream)));
      connection.on("close", () => dispatch(setCallEnd(true)));
      connection.on("error", () => dispatch(setCallEnd(true)));
      dispatch(setCallEnd(false));
      dispatch(setIncommingPeerInstance(connection));
      dispatch(setMyVideoStream(stream));
      dispatch(setCallMade(true));
      socket?.emit("callData", { groupId });
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
    }
  };

  return (
    <>
      <div className="flex items-center gap-4">
        <Avatar
          className="h-10 w-10 ring-2 ring-slate-300"
          alt={`${group.groupName}`}
          src={`${group.groupDP}`}
        />
        <h2 className="text-slate-300 text-xl">{group.groupName}</h2>
      </div>
      <div className="flex">
                <button
          className="theme-sm text-white rounded-2xl p-2 h-full w-16 flex justify-center items-center theme-hover"
          aria-label="Start video call" onClick={call} disabled={!remotePeer || !peer}
        >
          <VideoCallIcon />
        </button>
      </div>
    </>
  );
};

UserBar.propTypes = { group: PropTypes.shape({ groupName: PropTypes.string, groupDP: PropTypes.string }).isRequired }; export default UserBar;
