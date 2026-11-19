import React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

// 3D hover-tilt card with a soft entrance. Mouse only; respects prefers-reduced-motion.
export default function Tilt({ children, className = "", max = 7, index = 0, scroll = false }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), { stiffness: 220, damping: 20 });
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), { stiffness: 220, damping: 20 });

  const move = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => { mx.set(0); my.set(0); };

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 22, rotateX: 10 }}
      {...(scroll ? { whileInView: { opacity: 1, y: 0, rotateX: 0 }, viewport: { once: true, margin: "-60px" } } : { animate: { opacity: 1, y: 0, rotateX: 0 } })}
      transition={{ duration: 0.8, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1100 }}
    >
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={reduce ? undefined : { rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}
        className="h-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
