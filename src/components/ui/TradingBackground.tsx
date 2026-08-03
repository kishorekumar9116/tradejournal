"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function TradingBackground() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-background">
      
      {/* Subtle Luxury Gradient Mesh */}
      <motion.div 
        animate={{ 
          background: [
            "radial-gradient(circle at 0% 0%, rgba(212,175,55,0.03) 0%, transparent 50%)",
            "radial-gradient(circle at 100% 100%, rgba(212,175,55,0.05) 0%, transparent 50%)",
            "radial-gradient(circle at 0% 100%, rgba(212,175,55,0.04) 0%, transparent 50%)",
            "radial-gradient(circle at 100% 0%, rgba(212,175,55,0.02) 0%, transparent 50%)",
            "radial-gradient(circle at 0% 0%, rgba(212,175,55,0.03) 0%, transparent 50%)"
          ]
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0"
      />

      {/* Elegant Moving Light Beams */}
      <motion.div 
        animate={{ 
          transform: ["rotate(-45deg) translateX(-100%)", "rotate(-45deg) translateX(200%)"]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 5 }}
        className="absolute top-0 left-0 w-[200%] h-32 bg-gradient-to-b from-transparent via-primary/5 to-transparent blur-3xl opacity-30"
      />

      {/* Abstract Glowing Curve (Elegant) */}
      <svg className="absolute w-full h-full opacity-[0.08]" preserveAspectRatio="none" viewBox="0 0 1440 320">
        <motion.path 
          animate={{ d: [
            "M0,250 C400,100 800,400 1440,200 L1440,320 L0,320 Z",
            "M0,150 C400,300 800,100 1440,250 L1440,320 L0,320 Z",
            "M0,250 C400,100 800,400 1440,200 L1440,320 L0,320 Z"
          ]}}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          fill="url(#gold-glow)"
        />
        <defs>
          <linearGradient id="gold-glow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* Floating Gold Dust (Luxurious, Very Slow) */}
      {mounted && [...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          animate={{ 
            y: ["110vh", "-10vh"],
            x: [Math.random() * 40 - 20, Math.random() * -40 + 20],
            opacity: [0, 0.4, 0]
          }}
          transition={{ 
            duration: 20 + Math.random() * 30, 
            repeat: Infinity, 
            ease: "linear",
            delay: -(Math.random() * 40)
          }}
          className="absolute w-1 h-1 bg-primary rounded-full blur-[1px] shadow-[0_0_8px_rgba(212,175,55,1)]"
          style={{ 
            left: `${Math.random() * 100}%`,
            width: `${Math.random() * 3 + 1}px`,
            height: `${Math.random() * 3 + 1}px`
          }}
        />
      ))}

      {/* Static Premium Grid Overlay (Very Faint) */}
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#d4af3705_1px,transparent_1px),linear-gradient(to_bottom,#d4af3705_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_60%,transparent_100%)] opacity-40 pointer-events-none"
      />
    </div>
  );
}

