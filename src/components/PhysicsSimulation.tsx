import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export function PhysicsSimulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Simulation states
  const [gravity, setGravity] = useState(9.8);
  const [velocityMulti, setVelocityMulti] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  
  // Track parameters to show real-time changes
  const lastTimeRef = useRef<number>(0);
  const animationRef = useRef<number>(0);
  const particlesRef = useRef(Array.from({ length: 15 }).map(() => ({
    x: Math.random() * 800,
    y: Math.random() * 600,
    vx: (Math.random() - 0.5) * 100,
    vy: (Math.random() - 0.5) * 100,
    radius: Math.random() * 8 + 4,
    color: `hsl(${Math.random() * 60 + 200}, 80%, 60%)`, // Cool blues/purples
    mass: Math.random() * 10 + 2
  })));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (time: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const deltaTime = (time - lastTimeRef.current) / 1000; // in seconds
      lastTimeRef.current = time;
      
      const width = canvas.width;
      const height = canvas.height;

      // Clear the canvas
      ctx.fillStyle = 'rgba(5, 5, 5, 0.3)';
      ctx.fillRect(0, 0, width, height);

      if (isPlaying) {
        particlesRef.current.forEach(p => {
          // Apply forces
          p.vy += gravity * p.mass * deltaTime * 10; // Scaled for visual effect
          
          p.x += p.vx * velocityMulti * deltaTime;
          p.y += p.vy * velocityMulti * deltaTime;

          // Floor collision
          if (p.y + p.radius > height) {
            p.y = height - p.radius;
            p.vy *= -0.8; // Bounciness
            // Friction
            p.vx *= 0.99;
          }
          // Walls
          if (p.x - p.radius < 0) {
            p.x = p.radius;
            p.vx *= -0.8;
          }
          if (p.x + p.radius > width) {
            p.x = width - p.radius;
            p.vx *= -0.8;
          }
          // Ceiling
          if (p.y - p.radius < 0) {
            p.y = p.radius;
            p.vy *= -0.8;
          }
        });
      }

      // Draw particles
      particlesRef.current.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      });

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [gravity, velocityMulti, isPlaying]);

  const addParticle = () => {
      particlesRef.current.push({
          x: 400 + (Math.random() - 0.5) * 50,
          y: 50,
          vx: (Math.random() - 0.5) * 200,
          vy: (Math.random() - 0.5) * 50,
          radius: Math.random() * 8 + 4,
          color: `hsl(${Math.random() * 60 + 200}, 80%, 60%)`,
          mass: Math.random() * 10 + 2
      });
  };

  const clearParticles = () => {
      particlesRef.current = [];
  }

  return (
    <div className="flex flex-col h-full bg-[#0c0c0d]/80 rounded-3xl border border-white/5 overflow-hidden animate-fade-in shadow-2xl">
      <div className="p-6 border-b border-white/5 bg-slate-950/40">
        <h2 className="text-xl font-medium text-white flex items-center gap-2 mb-2">
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#d4af37]"><circle cx="12" cy="12" r="10"></circle><path d="m14 10-4 4"></path><path d="m10 10 4 4"></path></svg>
           Universal Physics Simulation Engine
        </h2>
        <p className="text-sm text-slate-400">
           Real-time generative visualization of gravitational and velocity changes relative to the Sumarnkant Framework. Adjust constraints below.
        </p>
      </div>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row shadow-inner">
        {/* Output Canvas Area */}
        <div className="flex-1 w-full relative sm:h-[400px] lg:h-auto border-b lg:border-b-0 lg:border-r border-white/5 bg-black overflow-hidden flex items-center justify-center p-4">
            <div className="w-full h-full max-w-4xl border border-white/10 rounded-2xl overflow-hidden relative shadow-[0_0_40px_rgba(45,212,191,0.05)] bg-[#050505]">
                <canvas 
                    ref={canvasRef} 
                    width={800} 
                    height={600} 
                    className="w-full h-full object-contain cursor-crosshair"
                    style={{ aspectRatio: '8/6' }}
                    onClick={(e) => {
                        const rect = canvasRef.current?.getBoundingClientRect();
                        if (!rect) return;
                        const scaleX = 800 / rect.width;
                        const scaleY = 600 / rect.height;
                        const x = (e.clientX - rect.left) * scaleX;
                        const y = (e.clientY - rect.top) * scaleY;
                        particlesRef.current.push({
                            x, y,
                            vx: (Math.random() - 0.5) * 100,
                            vy: (Math.random() - 0.5) * 100,
                            radius: Math.random() * 8 + 4,
                            color: `hsl(${Math.random() * 60 + 200}, 80%, 60%)`,
                            mass: Math.random() * 10 + 2
                        });
                    }}
                />
                {!isPlaying && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
                        <span className="px-4 py-2 bg-slate-900/80 rounded-xl text-slate-300 font-mono text-sm border border-slate-700">PAUSED - CONSTANT STATE</span>
                    </div>
                )}
                <div className="absolute top-4 left-4 text-xs font-mono text-slate-500 pointer-events-none opacity-50 select-none">
                    G: {gravity.toFixed(2)}m/s² | v_multi: {velocityMulti.toFixed(2)}x
                </div>
            </div>
        </div>

        {/* Controls Area */}
        <div className="w-full lg:w-80 flex-shrink-0 bg-slate-950 overflow-y-auto p-6 space-y-8">
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-300">Gravitational Force</label>
                    <span className="text-xs font-mono text-[#d4af37] bg-white/5 px-2 py-0.5 rounded">{gravity.toFixed(2)} m/s²</span>
                </div>
                <input 
                    type="range" 
                    min="-10" max="30" step="0.1" 
                    value={gravity} 
                    onChange={e => setGravity(parseFloat(e.target.value))}
                    className="w-full accent-[#d4af37] h-1.5 bg-slate-800 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Anti-Gravity</span>
                    <span>Earth (9.81)</span>
                    <span>High-G</span>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-300">Velocity Multiplier (Time Dilation)</label>
                    <span className="text-xs font-mono text-teal-400 bg-white/5 px-2 py-0.5 rounded">{velocityMulti.toFixed(2)}x</span>
                </div>
                <input 
                    type="range" 
                    min="0.1" max="5" step="0.1" 
                    value={velocityMulti} 
                    onChange={e => setVelocityMulti(parseFloat(e.target.value))}
                    className="w-full accent-teal-500 h-1.5 bg-slate-800 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Slow</span>
                    <span>Real-time</span>
                    <span>Fast</span>
                </div>
            </div>
            
            <hr className="border-white/5" />

            <div className="space-y-3">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`w-full py-3 rounded-xl text-sm font-medium transition-all ${isPlaying ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold'}`}
                >
                  {isPlaying ? 'Pause Simulation' : 'Resume Simulation'}
                </button>

                <div className="flex gap-2">
                    <button 
                    onClick={addParticle}
                    className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-medium border border-white/10 transition-colors"
                    >
                    Inject Body
                    </button>
                    <button 
                    onClick={clearParticles}
                    className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-medium border border-red-500/20 transition-colors"
                    >
                    Clear Space
                    </button>
                </div>
                
                <p className="text-[10px] text-slate-500 mt-4 leading-relaxed">
                    * Interactive: Click anywhere on the simulation grid to inject a celestial body or particle into the system with randomized vectors.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}
