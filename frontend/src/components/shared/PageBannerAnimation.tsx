"use client";

import { motion } from "framer-motion";

interface PageBannerAnimationProps {
  children: React.ReactNode;
}

export default function PageBannerAnimation({
  children,
}: PageBannerAnimationProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="max-w-3xl"
    >
      {children}
    </motion.div>
  );
}
