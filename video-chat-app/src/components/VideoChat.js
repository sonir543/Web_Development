import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import Peer from "simple-peer";
import { v4 as uuid } from "uuid";

let socket;

const VideoChat = () => {
  const [peers, setPeers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const userVideo = useRef();
  const peersRef = useRef([]);
  const roomID = "demo-room";

  useEffect(() => {
    try {
      socket = io("http://localhost:5000", {
        transports: ["websocket"],
        reconnectionAttempts: 3,
        timeout: 5000,
      });
    } catch (err) {
      setError("Could not connect to signaling server. Please check your network or server status.");
      setLoading(false);
      return;
    }

    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        userVideo.current.srcObject = stream;
        setLoading(false);

        socket.emit("join-room", roomID);

        socket.on("user-joined", (userID) => {
          const peer = createPeer(userID, socket.id, stream);
          peersRef.current.push({ peerID: userID, peer });
          setPeers((users) => [...users, peer]);
        });

        socket.on("signal", ({ from, signal }) => {
          const peerObj = peersRef.current.find(p => p.peerID === from);
          if (peerObj) {
            peerObj.peer.signal(signal);
          } else {
            const peer = addPeer(signal, from, stream);
            peersRef.current.push({ peerID: from, peer });
            setPeers((users) => [...users, peer]);
          }
        });

        socket.on("user-left", (id) => {
          const peerObj = peersRef.current.find(p => p.peerID === id);
          if (peerObj) peerObj.peer.destroy();
          peersRef.current = peersRef.current.filter(p => p.peerID !== id);
          setPeers(peers => peers.filter(p => p.peerID !== id));
        });
      })
      .catch(() => {
        setError("Could not access camera or microphone. Please allow permissions.");
        setLoading(false);
      });

    return () => {
      if (socket) socket.disconnect();
      peersRef.current.forEach(({ peer }) => peer.destroy());
    };
  }, []);

  function createPeer(userToSignal, callerID, stream) {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream,
    });

    peer.on("signal", signal => {
      socket.emit("signal", { to: userToSignal, signal });
    });

    return peer;
  }

  function addPeer(incomingSignal, callerID, stream) {
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream,
    });

    peer.signal(incomingSignal);

    return peer;
  }

  return (
    <div className="video-section">
      {error && <div style={{color: 'red', marginBottom: 10, fontWeight: 'bold'}}>{error}</div>}
      {loading && <div style={{color: '#764ba2', fontWeight: 'bold'}}>Loading video stream...</div>}
      <video muted ref={userVideo} autoPlay playsInline style={{ width: "300px", display: loading ? 'none' : 'block' }} />
      {peers.map((peer, index) => (
        <Video key={index} peer={peer} />
      ))}
    </div>
  );
};

const Video = ({ peer }) => {
  const ref = useRef();

  useEffect(() => {
    peer.on("stream", stream => {
      ref.current.srcObject = stream;
    });
  }, [peer]);

  return <video playsInline autoPlay ref={ref} style={{ width: "300px" }} />;
};

export default VideoChat;