"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment } from "@react-three/drei";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

const DEFAULT_POS = new THREE.Vector3(0.8, 1.8, 3.2);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.8, 0);

// Monitor screen center and camera position (from debug data)
// Mesh: Monitor_Monitor_0, pos=(0.55, 1.18, -0.03), size=(0.56, 0.40, 0.38)
const MONITOR_CENTER = new THREE.Vector3(0.39, 1.18, 0.16);
const MONITOR_CAM = new THREE.Vector3(0.39, 1.18, 0.48);

function DeskModel({
  onMonitorClick,
}: {
  onMonitorClick: () => void;
}) {
  const { scene } = useGLTF("/computer_desk.glb");
  const monitorGroup = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    const monitor = scene.getObjectByName("Monitor_Monitor_0");
    if (monitor) {
      monitorGroup.current = monitor;
    }
  }, [scene]);

  const handleClick = useCallback(
    (e: any) => {
      e.stopPropagation();
      if (!monitorGroup.current) return;

      // Check if clicked object is the monitor or a descendant
      let obj: THREE.Object3D | null = e.object;
      while (obj) {
        if (obj === monitorGroup.current || obj.name === "Monitor_Monitor_0") {
          onMonitorClick();
          return;
        }
        obj = obj.parent;
      }
    },
    [onMonitorClick]
  );

  return (
    <primitive
      object={scene}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    />
  );
}

function CameraController({
  isZoomed,
  onDone,
}: {
  isZoomed: boolean;
  onDone: () => void;
}) {
  const controlsRef = useRef<any>(null);
  const destPos = useRef(DEFAULT_POS.clone());
  const destTarget = useRef(DEFAULT_TARGET.clone());
  const animating = useRef(false);
  const prevZoomed = useRef(false);

  if (isZoomed !== prevZoomed.current) {
    if (isZoomed) {
      destPos.current.copy(MONITOR_CAM);
      destTarget.current.copy(MONITOR_CENTER);
    } else {
      destPos.current.copy(DEFAULT_POS);
      destTarget.current.copy(DEFAULT_TARGET);
    }
    animating.current = true;
    prevZoomed.current = isZoomed;
  }

  useFrame(({ camera }) => {
    if (!animating.current || !controlsRef.current) return;

    camera.position.lerp(destPos.current, 0.06);
    controlsRef.current.target.lerp(destTarget.current, 0.06);
    controlsRef.current.update();

    if (camera.position.distanceTo(destPos.current) < 0.01) {
      animating.current = false;
      if (!isZoomed) onDone();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      target={DEFAULT_TARGET}
      maxPolarAngle={Math.PI * 0.55}
      minPolarAngle={Math.PI * 0.15}
      minDistance={0.3}
      maxDistance={6}
      enablePan={false}
    />
  );
}

export default function Scene() {
  const [isZoomed, setIsZoomed] = useState(false);

  const handleMonitorClick = useCallback(() => {
    if (!isZoomed) setIsZoomed(true);
  }, [isZoomed]);

  const handleBack = useCallback(() => {
    setIsZoomed(false);
  }, []);

  const handleAnimDone = useCallback(() => {}, []);

  return (
    <div className="w-full h-full relative" style={{ background: "#e8e8e8" }}>
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center text-white/60 text-lg">
            {"加载中..."}
          </div>
        }
      >
        <Canvas
          shadows
          camera={{ position: [0.8, 1.8, 3.2], fov: 42 }}
          gl={{ antialias: true }}
        >
          <fog attach="fog" args={["#e8e8e8", 4, 15]} />
          <color attach="background" args={["#e8e8e8"]} />
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[2, 3, 2]}
            intensity={0.8}
            color="#ffeedd"
            castShadow
          />
          <pointLight
            position={[-1.5, 2, 1.5]}
            intensity={0.3}
            color="#ffcc88"
          />
          <Environment preset="city" environmentIntensity={0.4} />

          <DeskModel onMonitorClick={handleMonitorClick} />
          <CameraController isZoomed={isZoomed} onDone={handleAnimDone} />
        </Canvas>
      </Suspense>

      {isZoomed && (
        <button
          onClick={handleBack}
          className="absolute top-6 left-6 bg-white/90 backdrop-blur-sm text-gray-700 px-5 py-2.5 rounded-lg shadow-md hover:bg-white transition-colors text-sm font-medium cursor-pointer"
        >
          ← 返回
        </button>
      )}

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/30 text-sm pointer-events-none select-none">
        {isZoomed ? "点击「返回」回到全景" : "拖拽旋转 · 滚轮缩放 · 点击显示器放大"}
      </div>
    </div>
  );
}
