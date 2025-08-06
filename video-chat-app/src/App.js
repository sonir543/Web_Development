import VideoChat from "./components/VideoChat";
import Chat from "./components/Chat";
import './App.css';

function LiveBackground() {
  return (
    <div className="live-bg">
      <div className="animated-bubble" style={{width: 180, height: 180, left: '10vw', top: '20vh', animationDelay: '0s', background: '#fff'}} />
      <div className="animated-bubble" style={{width: 120, height: 120, left: '70vw', top: '60vh', animationDelay: '2s', background: '#fff'}} />
      <div className="animated-bubble" style={{width: 90, height: 90, left: '50vw', top: '10vh', animationDelay: '1s', background: '#fff'}} />
      <div className="animated-bubble" style={{width: 60, height: 60, left: '80vw', top: '30vh', animationDelay: '3s', background: '#fff'}} />
    </div>
  );
}

function App() {
  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      <LiveBackground />
      <h1 style={{ margin: "2rem 0 1rem 0", fontSize: "2rem", fontWeight: "bold", textAlign: "center", color: "#fff", textShadow: "0 2px 8px #764ba2" }}>Multi-language Video Chat</h1>
      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", justifyContent: "center", width: "100%", zIndex: 2, position: "relative" }}>
        <div className="card video-section">
          <VideoChat />
        </div>
        <div className="card chat-section">
          <Chat />
        </div>
      </div>
    </div>
  );
}

export default App;
