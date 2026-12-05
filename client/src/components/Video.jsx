import PropTypes from "prop-types";
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CallEndIcon from '@mui/icons-material/CallEnd';
import DuoIcon from '@mui/icons-material/Duo';
import { setCallEnd, setCallMade, setIncommingCall, setIncommingPeerInstance, setMyVideoStream, setOtherVideoStream } from '../reduxStore/slices/call-slice';
import { Avatar } from '@mui/material';
const Video = ({ callData }) => {
  const dispatch = useDispatch();
  const myVideoRef = useRef(null);
  const otherVideoRef = useRef(null);
  const myVideoStream = useSelector((state) => state.call.myVideoStream);
  const otherVideoStream = useSelector((state) => state.call.otherVideoStream);
  const connection = useSelector((state) => state.call.incommingPeerInstance);
  const incommingCall = useSelector((state) => state.call.incommingCall);
  const callMade = useSelector((state) => state.call.callMade);
  const callEnd = useSelector((state) => state.call.callEnd);
  const [callAccepted, setCallAccepted] = useState(false);

  useEffect(() => {
    if (myVideoRef.current) myVideoRef.current.srcObject = myVideoStream;
    if (otherVideoRef.current) otherVideoRef.current.srcObject = otherVideoStream;
  }, [myVideoStream, otherVideoStream, callMade, callAccepted]);

  const endCall = useCallback(() => {
    connection?.close();
    myVideoStream?.getTracks().forEach((track) => track.stop());
    otherVideoStream?.getTracks().forEach((track) => track.stop());
    dispatch(setIncommingPeerInstance(null));
    dispatch(setMyVideoStream(null));
    dispatch(setOtherVideoStream(null));
    dispatch(setIncommingCall(false));
    dispatch(setCallMade(false));
    if (!callEnd) dispatch(setCallEnd(true));
    setCallAccepted(false);
  }, [callEnd, connection, dispatch, myVideoStream, otherVideoStream]);

  useEffect(() => {
    if (callEnd && (connection || callMade || callAccepted)) endCall();
  }, [callAccepted, callEnd, callMade, connection, endCall]);

  const acceptCall = async () => {
    if (!connection || !navigator.mediaDevices) return;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      connection.on("stream", (remoteStream) => dispatch(setOtherVideoStream(remoteStream)));
      connection.on("error", () => dispatch(setCallEnd(true)));
      connection.answer(stream);
      dispatch(setMyVideoStream(stream));
      setCallAccepted(true);
      dispatch(setIncommingCall(false));
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      endCall();
    }
  };

  return (
    <>
      {(callMade || callAccepted) && (
        <div className="h-[30rem] w-[50rem] flex items-center justify-center">
          <div className="h-full w-full relative rounded-3xl flex items-center justify-center ring-2 ring-slate-300">
            
            <video
              autoPlay playsInline ref={otherVideoRef}
              className="h-full w-full object-cover rounded-3xl"
            ></video>
          </div>
          <div className="absolute z-10 bottom-6 right-6 h-[20%] w-[20%] ring-4 ring-slate-500 rounded-3xl overflow-hidden flex items-center justify-center">
            <video
              autoPlay playsInline ref={myVideoRef}
              muted
              className="h-full w-full object-cover rounded-3xl"
            ></video>
          </div>
        </div>
      )}
      {incommingCall && (
        <div  className=' flex flex-col justify-center items-center min-h-[23rem] min-w-56'>

          <div className='flex flex-col justify-center items-center gap-5 m-6'>
          <Avatar
                className="h-36 w-36 text-4xl ring-8 ring-slate-300 "
                
                src={`${callData?.groupDP}`}
                alt={`${callData?.groupName}`}
              />
              <h2 className='text-3xl'>{`${callData?.groupName}`}</h2>
          </div>

        <div className="flex justify-center gap-9 w-full   mt-4  bottom-8">
          <button aria-label="Accept video call"
            onClick={acceptCall}
            className="px-4 py-2 bg-green-500 text-white rounded-full hover:bg-emerald-600 transition-all"
          >
          <DuoIcon/>
          </button>
          <button aria-label="End video call"
            onClick={() => {
              endCall();
            }}
            className="px-4 py-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all"
          >
            <CallEndIcon/>
          </button>
  
        </div>
        </div>
      )}
      {(callMade || callAccepted) && (
        <div className="flex justify-center mt-4 absolute bottom-8">
          <button aria-label="End video call"
            onClick={() => {
              endCall();
            }}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
          >
            <CallEndIcon/>
          </button>
        </div>
      )}
    </>
  );
};

Video.propTypes = { callData: PropTypes.shape({ groupName: PropTypes.string, groupDP: PropTypes.string }) }; export default Video;