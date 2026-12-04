"use client";

import { motion, useReducedMotion } from "framer-motion";

interface TextRevealProps {
  text?: string | null;
  className?: string;
  delay?: number;
}

export function TextReveal({ text, className, delay = 0 }: TextRevealProps) {
  const reduce = useReducedMotion();

  // Prevent errors when text is missing
  const safeText = text?.trim() || "";

  if (!safeText) {
    return null;
  }

  const words = safeText.split(/\s+/);

  if (reduce) {
    return <span className={className}>{safeText}</span>;
  }

  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
    >
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "100%", opacity: 0 },
              visible: {
                y: 0,
                opacity: 1,
                transition: {
                  duration: 0.55,
                  delay: delay + i * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                },
              },
            }}
          >
            {word}
          </motion.span>

          {i < words.length - 1 && "\u00A0"}
        </span>
      ))}
    </motion.span>
  );
}
