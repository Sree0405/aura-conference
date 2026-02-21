import { motion } from 'framer-motion';

export default function HeroSection() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center mt-16 mb-16"
    >
      <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
        Aura Conference for{' '}
        <span className="text-gradient">Everyone</span>
      </h1>

      <p className="text-lg text-muted-foreground max-w-xl mx-auto">
        Secure, fast, and modern video meetings with real-time chat,
        screen sharing, and collaboration.
      </p>
    </motion.div>
  );
}