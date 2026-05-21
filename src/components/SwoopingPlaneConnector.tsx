import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface SwoopingPlaneProps {
  currentSection: number;
}

export default function SwoopingPlaneConnector({ currentSection }: SwoopingPlaneProps) {
  const [triggerPlane, setTriggerPlane] = useState(false);
  const [flightDirection, setFlightDirection] = useState<"up" | "down" | "none">("none");
  const [prevSection, setPrevSection] = useState(0);

  useEffect(() => {
    if (prevSection !== currentSection) {
      const direction = currentSection > prevSection ? "down" : "up";
      setFlightDirection(direction);
      setTriggerPlane(true);
      setPrevSection(currentSection);

      // Reset animation after it is finished
      const timer = setTimeout(() => {
        setTriggerPlane(false);
        setFlightDirection("none");
      }, 3500);

      return () => clearTimeout(timer);
    }
  }, [currentSection, prevSection]);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      <AnimatePresence>
        {triggerPlane && (
          <>
            {/* Visual Dotted Flight Line Overlay Connecting the screen */}
            <motion.svg
              className="absolute inset-0 w-full h-full opacity-35"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.8, ease: "easeInOut" }}
            >
              {flightDirection === "down" ? (
                // Swooping curved line down from top right to bottom left
                <path
                  d="M 80% 10% Q 20% 45%, 90% 90%"
                  fill="none"
                  stroke="#7c3aed" // Neon Purple
                  strokeWidth="3.5"
                  strokeDasharray="8,8"
                />
              ) : (
                // Swooping curved line up from bottom left to top right
                <path
                  d="M 10% 90% Q 80% 55%, 20% 10%"
                  fill="none"
                  stroke="#d97706" // Bronze Brown
                  strokeWidth="3.5"
                  strokeDasharray="8,8"
                />
              )}
            </motion.svg>

            {/* Jet Sparkle Particles following the swoop */}
            {[...Array(6)].map((_, idx) => (
              <motion.div
                key={`sparkle-${idx}`}
                className={`absolute w-3.5 h-3.5 rounded-full ${
                  flightDirection === "down" ? "bg-purple-400" : "bg-amber-500"
                } blur-xs shadow-lg`}
                initial={{
                  x: flightDirection === "down" ? "80%" : "10%",
                  y: flightDirection === "down" ? "10%" : "90%",
                  scale: 0.2,
                  opacity: 0.9,
                }}
                animate={{
                  x: flightDirection === "down" ? ["80%", "40%", "90%"] : ["10%", "60%", "20%"],
                  y: flightDirection === "down" ? ["10%", "50%", "90%"] : ["90%", "55%", "10%"],
                  scale: [0.2, 1, 0.4, 0],
                  opacity: [0.9, 0.6, 0.3, 0],
                }}
                transition={{
                  duration: 2.5,
                  delay: idx * 0.08,
                  ease: "easeInOut",
                }}
              />
            ))}

            {/* Giant Shaded Vector Paper Airplane flying along viewport boundaries */}
            <motion.div
              initial={{
                x: flightDirection === "down" ? "80%" : "10%",
                y: flightDirection === "down" ? "10%" : "90%",
                rotate: flightDirection === "down" ? 135 : -45,
                scale: 0.1,
              }}
              animate={{
                x: flightDirection === "down" ? ["80%", "30%", "95%"] : ["10%", "70%", "15%"],
                y: flightDirection === "down" ? ["10%", "52%", "95%"] : ["90%", "45%", "5%"],
                rotate: flightDirection === "down" ? [135, 185, 210] : [-45, 10, 45],
                scale: [0.3, 1.2, 0.8, 0.2],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 2.8, ease: "easeInOut" }}
              className="absolute drop-shadow-[0_20px_25px_rgba(12,8,39,0.3)] filter"
            >
              <div className="relative">
                {/* Visual sonic wind ripple background circle */}
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 ${
                  flightDirection === "down" ? "bg-purple-500/10" : "bg-amber-500/10"
                } rounded-full blur-xl animate-pulse`}></div>

                <svg width="140" height="90" viewBox="0 0 100 80" fill="none">
                  {flightDirection === "down" ? (
                    // Purple Airplane Shading
                    <>
                      <path d="M0,45 L100,5 L50,55 Z" fill="#7c3aed" opacity="0.95" />
                      <path d="M50,55 L100,5 L60,80 Z" fill="#5b21b6" />
                      <path d="M0,45 L50,55 L50,49 Z" fill="#4c1d95" />
                      <path d="M50,55 L60,80 L50,49 Z" fill="#2e1065" />
                    </>
                  ) : (
                    // Amber/Bronze Airplane Shading
                    <>
                      <path d="M0,45 L100,5 L50,55 Z" fill="#d97706" opacity="0.95" />
                      <path d="M50,55 L100,5 L60,80 Z" fill="#b45309" />
                      <path d="M0,45 L50,55 L50,49 Z" fill="#78350f" />
                      <path d="M50,55 L60,80 L50,49 Z" fill="#451a03" />
                    </>
                  )}
                </svg>

                {/* Wind trail lines */}
                <div className={`absolute right-full top-1/2 -translate-y-1/2 w-28 h-0.5 bg-gradient-to-r from-transparent ${
                  flightDirection === "down" ? "to-purple-500/70" : "to-amber-500/70"
                } origin-right rotate-[12deg]`} />
                <div className={`absolute right-full top-1/2 -translate-y-1/2 w-24 h-0.5 bg-gradient-to-r from-transparent ${
                  flightDirection === "down" ? "to-purple-300/40" : "to-amber-300/40"
                } origin-right -rotate-[12deg]`} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
