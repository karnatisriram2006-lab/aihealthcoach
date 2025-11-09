import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  gradient?: boolean;
  hover?: boolean;
}

export function Card({ children, className = '', gradient = false, hover = true }: CardProps) {
  const baseStyles = 'rounded-xl p-6 shadow-lg';
  const gradientStyles = gradient
    ? 'bg-gradient-to-br from-white to-gray-50'
    : 'bg-white';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={hover ? { y: -5, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' } : {}}
      className={`${baseStyles} ${gradientStyles} ${className}`}
    >
      {children}
    </motion.div>
  );
}
