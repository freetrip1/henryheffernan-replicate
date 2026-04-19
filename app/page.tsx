"use client";

import dynamic from "next/dynamic";

const Scene = dynamic(() => import("../components/Scene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center text-white/60 text-lg">
      {"\u52a0\u8f7d3D\u573a\u666f\u4e2d..."}
    </div>
  ),
});

export default function Home() {
  return (
    <main className="w-screen h-screen">
      <Scene />
    </main>
  );
}
