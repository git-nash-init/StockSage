"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

export function FloatingActions() {
  return (
    <motion.a
      href="#"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      aria-label="Chat with the StockSage community"
      className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full text-white shadow-xl"
      style={{ background: "linear-gradient(135deg,#25d366,#128c7e)" }}
    >
      <MessageCircle size={26} fill="currentColor" strokeWidth={0} />
      <span
        className="absolute inset-0 -z-10 animate-ping rounded-full opacity-30"
        style={{ background: "#25d366" }}
      />
    </motion.a>
  );
}
