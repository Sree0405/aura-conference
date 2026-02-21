import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';

export default function PortfolioSection() {
  const openPortfolio = () => {
    window.open('https://sreefolio.vercel.app/', '_blank');
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="mt-32 text-center glass-strong rounded-xl p-10 shadow-glow-accent"
    >
      <h2 className="text-3xl font-bold mb-4">
        Built with ❤️ by Sreekanth
      </h2>

      <p className="text-muted-foreground max-w-lg mx-auto mb-6">
        Aura Conference is a full-stack WebRTC application designed
        and developed by me. Explore more projects on my portfolio.
      </p>

      <Button
        size="lg"
        className="gradient-primary"
        onClick={openPortfolio}
      >
        View My Portfolio <ExternalLink className="ml-2 h-4 w-4" />
      </Button>
    </motion.section>
  );
}