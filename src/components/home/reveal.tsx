"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  hoverLift?: boolean;
  className?: string;
};

export function Reveal({ children, delay = 0, hoverLift = false, className }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
      whileHover={hoverLift ? { y: -4 } : undefined}
    >
      {children}
    </motion.div>
  );
}