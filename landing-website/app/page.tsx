"use client";

import { useEffect, useState } from "react";

export default function LandingWebsite() {
  const [showApp, setShowApp] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Initializing AI Models...");
  const [streamlitReady, setStreamlitReady] = useState(false);

  useEffect(() => {
    // No infinite waiting logic needed. We will rely on the iframe's native onLoad event.
  }, []);

  const handleIframeLoad = () => {
    setProgress(100);
    setStatus("Finalizing Transition...");
    // Add a small delay to mask Streamlit's internal React rendering
    setTimeout(() => setStreamlitReady(true), 1500);
  };

  const launchStreamlitApp = () => {
    setShowApp(true);
    
    const messages = [
      "Initializing CNN Model...",
      "Loading YOLO Detector...",
      "Preparing Explainable AI...",
      "Loading Vegetation Indices...",
      "Connecting Satellite Services...",
    ];
    let step = 0;
    setProgress(15);
    
    const interval = setInterval(() => {
      if (step < messages.length) {
        setStatus(messages[step]);
        setProgress(15 + step * 10);
        step++;
      } else {
        clearInterval(interval);
      }
    }, 1500);
  };

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  if (showApp) {
    return (
      <div className="w-screen h-screen overflow-hidden bg-[#F8FAF5] relative">
        {/* The hidden Streamlit Application embedded natively */}
        <iframe 
          src={`${appUrl}/?embed=true`} 
          className="w-full h-full border-none absolute top-0 left-0 z-0"
          title="CropIntel AI Platform"
          allow="camera; microphone; fullscreen"
          onLoad={handleIframeLoad}
        />

        {/* The Loading Screen Overlay */}
        <div 
          className={`absolute top-0 left-0 w-full h-full z-50 bg-[radial-gradient(circle_at_center,#0f2115_0%,#050a06_100%)] flex flex-col items-center justify-center font-poppins text-white transition-opacity duration-[800ms] pointer-events-none ${streamlitReady ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
          <div className="relative w-[120px] h-[120px] rounded-full border-2 border-white/5 flex items-center justify-center overflow-hidden mb-10 shadow-[0_0_40px_rgba(168,213,186,0.1)]">
            <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[conic-gradient(transparent,transparent,transparent,rgba(168,213,186,0.8))] animate-[scan_2s_linear_infinite]"></div>
            <div className="text-[3.5rem] relative z-10 text-[#a8d5ba]">🌿</div>
          </div>
          <div className="text-2xl font-semibold tracking-widest mb-2">CropIntel <span className="font-serif italic">AI</span></div>
          <div className="text-lg font-medium text-[#a8d5ba] tracking-wide mt-5 h-7 animate-pulse">{status}</div>
          <div className="w-[300px] h-1 bg-white/10 rounded-sm overflow-hidden relative mt-7">
            <div className="h-full bg-[#a8d5ba] transition-all duration-800" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
        
        <style>{`
          @keyframes scan { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <>
      {/* 1. Hero Section */}
      <section id="hero" className="relative w-full min-h-screen flex items-center font-poppins py-8 lg:py-0 overflow-hidden bg-black">
        <video className="absolute top-0 left-0 w-full h-full object-cover z-0" autoPlay loop muted playsInline>
          <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4" type="video/mp4" />
        </video>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.3)_0%,rgba(0,0,0,0.7)_100%)] z-10"></div>
        
        <div className="relative z-20 flex flex-col lg:flex-row w-full min-h-[90vh] lg:h-[90vh] p-4 sm:p-6 gap-6 max-w-[1600px] mx-auto items-stretch">
          <div className="flex-[0_0_100%] lg:flex-[0_0_52%] min-h-[75vh] lg:h-full rounded-3xl flex flex-col p-6 sm:p-10 justify-between bg-white/5 bg-blend-luminosity backdrop-blur-[40px] shadow-[4px_4px_4px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,0.2)]">
            <div className="flex justify-between items-center w-full">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex justify-center items-center text-xl">🌾</div>
                <span className="text-white font-semibold text-xl sm:text-2xl tracking-tight">CropIntel</span>
              </div>
              <div className="bg-white/5 backdrop-blur-md px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-white flex items-center gap-2 text-xs sm:text-sm hover:scale-105 hover:bg-white/10 transition-all cursor-pointer">
                Menu <span className="material-symbols-rounded text-sm sm:text-base">menu</span>
              </div>
            </div>
            
            <div className="flex-1 flex flex-col justify-center my-4">
              <h1 className="text-white text-4xl sm:text-5xl md:text-6xl lg:text-[5rem] font-medium leading-[1.05] tracking-tight my-4 sm:my-5">
                CropIntel <span className="font-serif italic text-white/80 font-normal">AI</span>
              </h1>
              <h3 className="text-white/90 text-lg sm:text-2xl font-normal mb-3 sm:mb-4">AI Powered Precision Agriculture Platform</h3>
              <p className="text-white/60 text-xs sm:text-base leading-relaxed max-w-full sm:max-w-[85%] mb-6 sm:mb-8">
                Advanced computer vision, plant disease diagnosis, vegetation indices, explainable AI, and satellite intelligence combined in one unified premium ecosystem.
              </p>
              
              <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                <button onClick={launchStreamlitApp} className="bg-white/5 backdrop-blur-[40px] px-6 py-3 sm:px-9 sm:py-4 rounded-full text-white flex items-center gap-3 sm:gap-4 font-semibold text-sm sm:text-lg border-none cursor-pointer hover:scale-105 transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]">
                  Launch CropIntel AI
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="material-symbols-rounded text-sm sm:text-base">arrow_forward</span>
                  </div>
                </button>
                
                <a href="#features" className="bg-white/5 backdrop-blur-md px-6 py-3 sm:px-8 sm:py-4 rounded-full text-white font-medium border-none cursor-pointer hover:scale-105 transition-all text-decoration-none text-sm sm:text-base inline-block">
                  Learn More
                </a>
              </div>
            </div>
          </div>

          <div className="hidden lg:flex flex-[0_0_46%] h-full flex-col justify-between">
            <div className="bg-white/5 backdrop-blur-md p-7 rounded-3xl mt-auto mb-6 self-start hover:scale-105 transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
              <h4 className="text-[#a8d5ba] m-0 mb-2 text-sm font-medium tracking-wide">CropIntel AI Platform</h4>
              <p className="text-[#a8d5ba] text-sm m-0 mb-2 font-medium">Dept. of CS (Data Science)</p>
              <p className="text-[#a8d5ba] text-sm m-0 font-medium">2026-27</p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-md rounded-[2.5rem] p-3 flex flex-col gap-3 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
              <div className="flex gap-3">
                <div className="flex-1 bg-white/5 p-7 rounded-[2rem] flex flex-col gap-4 hover:scale-105 transition-all">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"><span className="material-symbols-rounded">magic_button</span></div>
                  <span className="text-white text-sm font-medium">Processing</span>
                </div>
                <div className="flex-1 bg-white/5 p-7 rounded-[2rem] flex flex-col gap-4 hover:scale-105 transition-all">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"><span className="material-symbols-rounded">menu_book</span></div>
                  <span className="text-white text-sm font-medium">Diagnostic Archive</span>
                </div>
              </div>
              <div className="bg-white/5 border border-white/5 p-5 rounded-[2rem] flex items-center justify-between hover:scale-105 transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                    <span className="material-symbols-rounded text-2xl">visibility</span>
                  </div>
                  <div>
                    <h4 className="text-white m-0 mb-1 text-sm font-semibold tracking-wide">Explainable AI View</h4>
                    <p className="text-white/55 text-xs m-0">Neural network attention mapping</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:bg-white hover:text-black hover:border-white transition-all cursor-pointer">
                  <span className="material-symbols-rounded text-base">add</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Features Section */}
      <section id="features" className="w-full bg-[#050a06] py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl font-space-grotesk text-white font-bold mb-4">Unprecedented Crop Diagnostics</h2>
          <p className="text-[#a8d5ba] text-base sm:text-lg max-w-2xl mx-auto">Leveraging deep learning architectures to bring precision agriculture directly to your farm.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-[1200px] mx-auto">
          {[
            { icon: "biotech", title: "CNN Disease Classification", desc: "Instantly detect over 38 foliar diseases across 14 crop species using state-of-the-art vision models." },
            { icon: "psychology", title: "Explainable AI (XAI)", desc: "Transparent AI. See exactly where the neural network is looking using Grad-CAM and SHAP overlay mapping." },
            { icon: "satellite_alt", title: "Vegetation Indices", desc: "Advanced algorithmic calculation of VARI, ExG, and MGRVI to estimate photosynthetic efficiency." }
          ].map((feature, i) => (
            <div key={i} className="bg-white/5 border border-white/10 p-6 sm:p-8 rounded-2xl sm:rounded-3xl hover:bg-white/10 transition-all hover:-translate-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#a8d5ba]/20 flex items-center justify-center text-[#a8d5ba] mb-6">
                <span className="material-symbols-rounded text-3xl">{feature.icon}</span>
              </div>
              <h3 className="text-xl text-white font-semibold mb-3">{feature.title}</h3>
              <p className="text-white/60 leading-relaxed text-sm sm:text-base">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. About & Technology */}
      <section id="about" className="w-full bg-[#0a120c] py-16 sm:py-24 px-4 sm:px-6 border-t border-white/5">
        <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16 items-center">
          <div className="flex-1 w-full">
            <h2 className="text-3xl sm:text-4xl font-space-grotesk text-white font-bold mb-6">Engineered for Precision</h2>
            <p className="text-white/70 text-sm sm:text-lg leading-relaxed mb-6 font-normal">
              CropIntel AI represents the convergence of machine learning and agronomy. By analyzing microscopic variations in leaf coloration, vein structure, and light reflectance, our system identifies stress factors before they become visible to the human eye.
            </p>
            <ul className="space-y-4 mb-8">
              {['YOLOv11 Nano Architecture', 'Keras Convolutional Neural Networks', 'Multispectral RGB Approximation'].map((tech, i) => (
                <li key={i} className="flex items-center gap-3 text-white/80 text-sm sm:text-base">
                  <span className="material-symbols-rounded text-[#a8d5ba]">check_circle</span> {tech}
                </li>
              ))}
            </ul>
            <button onClick={launchStreamlitApp} className="bg-[#a8d5ba] text-[#050a06] px-8 py-3 rounded-full font-bold hover:bg-white transition-all text-sm sm:text-base">
              Try the AI Demo
            </button>
          </div>
          <div className="flex-1 w-full max-w-md mx-auto relative">
            <div className="aspect-square bg-gradient-to-br from-white/10 to-transparent rounded-[2rem] sm:rounded-[3rem] border border-white/10 flex items-center justify-center p-6 sm:p-8">
               <div className="w-full h-full bg-black/40 rounded-[1.5rem] sm:rounded-[2rem] border border-white/5 flex flex-col items-center justify-center relative overflow-hidden">
                  <span className="material-symbols-rounded text-8xl text-[#a8d5ba]/40 absolute">compost</span>
                  <div className="w-full h-1 bg-[#a8d5ba]/50 absolute top-1/2 -translate-y-1/2 animate-[scan_2s_linear_infinite] shadow-[0_0_20px_#a8d5ba]"></div>
                  <p className="text-white/50 relative z-10 font-space-grotesk tracking-widest mt-32 text-xs sm:text-sm">ANALYSIS ENGINE</p>
               </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
