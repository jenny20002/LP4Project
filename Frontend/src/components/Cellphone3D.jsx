// src/components/Cellphone3D.jsx
import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html, useGLTF } from "@react-three/drei";

function CellphoneModel() {
  const { scene } = useGLTF("/models/tu-modelo.glb"); // Solo si tienes el .glb correcto
  return <primitive object={scene} scale={2.5} />;
}

export default function Cellphone3D() {
  return (
    <div className="w-full flex justify-center items-center">
      <Canvas
        style={{ width: 380, height: 420, borderRadius: 32, background: "transparent" }}
        camera={{ position: [0, 0, 8], fov: 32 }}
        shadows
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[0, 10, 10]} intensity={0.9} />
        <Suspense fallback={null}>
          <CellphoneModel />
          {/* ... */}
        </Suspense>
        <OrbitControls
          enableZoom={false}
          autoRotate
          autoRotateSpeed={0.8}
          enablePan={false}
          minPolarAngle={Math.PI / 2.3}
          maxPolarAngle={Math.PI / 1.7}
        />
      </Canvas>
    </div>
  );
}
