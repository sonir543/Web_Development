import React, { useRef, useState } from "react";
import "./App.css";

function App() {
  const [srcImg, setSrcImg] = useState(null);
  const [processing, setProcessing] = useState(false);
  const inputRef = useRef();
  const canvasRef = useRef();
  const resultRef = useRef();

  // Wait for OpenCV to be ready
  const [cvReady, setCvReady] = useState(false);
  React.useEffect(() => {
    const check = setInterval(() => {
      if (window.cv && window.cv.imread) {
        setCvReady(true);
        clearInterval(check);
      }
    }, 100);
    return () => clearInterval(check);
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSrcImg(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const processImage = () => {
    if (!cvReady || !srcImg) return;
    setProcessing(true);
    try {
      const img = new window.Image();
      img.src = srcImg;
      img.onload = () => {
        try {
          const canvas = canvasRef.current;
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);

          // OpenCV processing
          let src = window.cv.imread(canvas);
          let dst = new window.cv.Mat();
          window.cv.cvtColor(src, dst, window.cv.COLOR_RGBA2GRAY, 0);
          window.cv.imshow(resultRef.current, dst);
          src.delete();
          dst.delete();
          setProcessing(false);
        } catch (err) {
          alert("OpenCV processing error: " + err);
          setProcessing(false);
        }
      };
      img.onerror = (err) => {
        alert("Image load error: " + err);
        setProcessing(false);
      };
    } catch (err) {
      alert("General error: " + err);
      setProcessing(false);
    }
  };

  return (
    <div className="App app-bg">
      <div className="card-container">
        <h2 className="app-title">WASM Image Processing Tool <span className="brand">(OpenCV.js)</span></h2>
        <input
          type="file"
          accept="image/*"
          ref={inputRef}
          onChange={handleImageUpload}
          disabled={!cvReady}
          className="file-input"
        />
        {!cvReady && <p className="loading">Loading OpenCV.js...</p>}
        {srcImg && (
          <div className="image-section">
            <div className="image-panel">
              <h4>Original Image</h4>
              <canvas ref={canvasRef} className="image-canvas" />
            </div>
            <div className="image-panel">
              <h4>Processed Image</h4>
              <canvas ref={resultRef} className="image-canvas" />
            </div>
          </div>
        )}
        {srcImg && (
          <div className="button-row">
            <button onClick={processImage} disabled={processing || !cvReady} className="process-btn">
              {processing ? "Processing..." : "Convert to Grayscale"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
