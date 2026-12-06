"use client";

import { motion } from "framer-motion";
import { useMounted } from "@/lib/hooks";

interface ParticleConfig {
  x1: number;
  x2: number;
  scale: number;
  duration: number;
  delay: number;
  left: string;
  width: string;
  height: string;
}

const PARTICLES: ParticleConfig[] = Array.from({ length: 20 }, (_, i) => {
  const seed1 = ((i * 37 + 13) % 100) / 100;
  const seed2 = ((i * 53 + 29) % 100) / 100;
  const seed3 = ((i * 71 + 41) % 100) / 100;
  return {
    x1: seed1 * 60 - 30,
    x2: seed2 * -60 + 30,
    scale: seed3 * 1.5 + 0.5,
    duration: 15 + seed1 * 25,
    delay: -(seed2 * 30),
    left: `${(seed3 * 96 + 2).toFixed(2)}%`,
    width: `${(seed1 * 4 + 1).toFixed(2)}px`,
    height: `${(seed2 * 4 + 1).toFixed(2)}px`,
  };
});

export function TradingBackground() {
  const mounted = useMounted();

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-background transition-colors duration-500">
      {/* Floating Kinetic Gold Embers */}
      {mounted &&
        PARTICLES.map((p, i) => (
          <motion.div
            key={i}
            animate={{
              y: ["110vh", "-10vh"],
              x: [p.x1, p.x2],
              opacity: [0, 0.6, 0],
              scale: [1, p.scale, 1],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "linear",
              delay: p.delay,
            }}
            className="absolute w-1 h-1 bg-primary rounded-full blur-[1px] shadow-[0_0_12px_rgba(212,175,55,0.8)]"
            style={{
              left: p.left,
              width: p.width,
              height: p.height,
            }}
          />
        ))}

      {/* Kinetic Antique Gold Gradient Mesh */}
      <motion.div
        animate={{
          background: [
            "radial-gradient(circle at 0% 0%, rgba(212,175,55,0.04) 0%, transparent 40%)",
            "radial-gradient(circle at 100% 100%, rgba(184,134,11,0.06) 0%, transparent 50%)",
            "radial-gradient(circle at 0% 100%, rgba(212,175,55,0.03) 0%, transparent 40%)",
            "radial-gradient(circle at 100% 0%, rgba(184,134,11,0.05) 0%, transparent 50%)",
            "radial-gradient(circle at 0% 0%, rgba(212,175,55,0.04) 0%, transparent 40%)",
          ],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0"
      />

      {/* Antique Clockwork / Gear 1 */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        className="absolute -top-64 -right-64 opacity-[0.03]"
      >
        <svg width="800" height="800" viewBox="0 0 100 100" fill="none" stroke="#D4AF37" strokeWidth="1">
          <circle cx="50" cy="50" r="40" />
          <circle cx="50" cy="50" r="35" strokeDasharray="2 4" />
          <circle cx="50" cy="50" r="10" />
          {[...Array(12)].map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="10"
              x2="50"
              y2="40"
              transform={`rotate(${i * 30} 50 50)`}
            />
          ))}
          {[...Array(24)].map((_, i) => (
            <path
              key={`tooth-${i}`}
              d="M48 10 L50 6 L52 10 Z"
              transform={`rotate(${i * 15} 50 50)`}
              fill="#D4AF37"
            />
          ))}
        </svg>
      </motion.div>

      {/* Antique Clockwork / Gear 2 */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 180, repeat: Infinity, ease: "linear" }}
        className="absolute -bottom-96 -left-48 opacity-[0.02]"
      >
        <svg width="1000" height="1000" viewBox="0 0 100 100" fill="none" stroke="#B8860B" strokeWidth="0.5">
          <circle cx="50" cy="50" r="45" />
          <circle cx="50" cy="50" r="30" />
          <circle cx="50" cy="50" r="5" />
          {[...Array(8)].map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="20"
              x2="50"
              y2="50"
              transform={`rotate(${i * 45} 50 50)`}
            />
          ))}
          {[...Array(36)].map((_, i) => (
            <path
              key={`tooth2-${i}`}
              d="M49 5 L50 2 L51 5 Z"
              transform={`rotate(${i * 10} 50 50)`}
              fill="#B8860B"
            />
          ))}
        </svg>
      </motion.div>

      {/* Abstract Glowing Orbs */}
      <motion.div
        animate={{
          x: ["-5%", "5%", "-5%"],
          y: ["-5%", "5%", "-5%"],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] bg-primary/20 rounded-full blur-[80px] pointer-events-none"
      />
      <motion.div
        animate={{
          x: ["5%", "-5%", "5%"],
          y: ["5%", "-5%", "5%"],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-1/4 right-1/4 w-[35vw] h-[35vw] bg-trade-green/15 rounded-full blur-[100px] pointer-events-none"
      />

      {/* Abstract Trading Trendline */}
      <motion.div
        animate={{ x: ["-50%", "0%"] }}
        transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        className="absolute top-1/3 left-0 w-[200vw] h-64 opacity-[0.25] pointer-events-none"
      >
        <svg width="100%" height="100%" viewBox="0 0 1000 100" preserveAspectRatio="none">
          <path
            d="M0,50 L50,40 L100,60 L150,30 L200,70 L250,20 L300,50 L350,10 L400,80 L450,40 L500,60 L550,20 L600,90 L650,30 L700,50 L750,20 L800,60 L850,30 L900,70 L950,40 L1000,50 M1000,50 L1050,40 L1100,60 L1150,30 L1200,70 L1250,20 L1300,50 L1350,10 L1400,80 L1450,40 L1500,60 L1550,20 L1600,90 L1650,30 L1700,50 L1750,20 L1800,60 L1850,30 L1900,70 L1950,40 L2000,50"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </motion.div>

      {/* Static Antique Grid Paper Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#d4af3708_1px,transparent_1px),linear-gradient(to_bottom,#d4af3708_1px,transparent_1px)] bg-[size:60px_60px] opacity-40 pointer-events-none mix-blend-overlay" />
    </div>
  );
}
