import React, { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter';
import './App.css';

function Model({ url, position, rotation, scale }) {
  const { scene } = useGLTF(url);
  scene.position.set(...position);
  scene.rotation.set(...rotation);
  scene.scale.set(...scale);
  return <primitive object={scene} />;
}

function ExportButton({ scene }) {
  const handleExport = () => {
    const exporter = new GLTFExporter();
    exporter.parse(
      scene,
      (gltf) => {
        const output = JSON.stringify(gltf);
        const blob = new Blob([output], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'scene.gltf';
        a.click();
        URL.revokeObjectURL(url);
      },
      { binary: false }
    );
  };
  return (
    <button onClick={handleExport} style={{ marginTop: '1rem' }}>Export</button>
  );
}

function App() {
  const [modelUrl, setModelUrl] = useState(null);
  const [position, setPosition] = useState([0, 0, 0]);
  const [rotation, setRotation] = useState([0, 0, 0]);
  const [scale, setScale] = useState([1, 1, 1]);
  const [editMode, setEditMode] = useState('move');
  const [sceneRef, setSceneRef] = useState();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setModelUrl(url);
    }
  };

  const handleEdit = (type, axis, value) => {
    if (type === 'move') {
      const newPos = [...position];
      newPos[axis] += value;
      setPosition(newPos);
    } else if (type === 'rotate') {
      const newRot = [...rotation];
      newRot[axis] += value;
      setRotation(newRot);
    } else if (type === 'scale') {
      const newScale = [...scale];
      newScale[axis] += value;
      setScale(newScale);
    }
  };

  return (
    <div className="App-3d-viewer">
      <aside className="App-sidebar">
        <h2>3D Model Viewer</h2>
        <input
          type="file"
          accept=".gltf,.glb"
          style={{ marginBottom: '1rem' }}
          onChange={handleFileChange}
        />
        <div style={{ marginBottom: '1rem' }}>
          <label>Edit Mode:</label>
          <select value={editMode} onChange={e => setEditMode(e.target.value)}>
            <option value="move">Move</option>
            <option value="rotate">Rotate</option>
            <option value="scale">Scale</option>
          </select>
        </div>
        <div>
          {[0, 1, 2].map(axis => (
            <div key={axis} style={{ marginBottom: 4 }}>
              <button onClick={() => handleEdit(editMode, axis, 0.1)}>+{['X','Y','Z'][axis]}</button>
              <button onClick={() => handleEdit(editMode, axis, -0.1)}>-{['X','Y','Z'][axis]}</button>
            </div>
          ))}
        </div>
        {modelUrl && sceneRef && (
          <ExportButton scene={sceneRef} />
        )}
      </aside>
      <main className="App-canvas-container">
        <Canvas
          camera={{ position: [0, 2, 6], fov: 60 }}
          shadows
          onCreated={({ scene }) => setSceneRef(scene)}
        >
          <ambientLight intensity={0.7} />
          <directionalLight position={[5, 10, 7.5]} intensity={0.7} castShadow />
          <OrbitControls />
          {modelUrl ? (
            <Model url={modelUrl} position={position} rotation={rotation} scale={scale} />
          ) : (
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#4f8cff" />
            </mesh>
          )}
        </Canvas>
      </main>
    </div>
  );
}

export default App;
