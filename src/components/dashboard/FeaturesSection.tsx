import { motion } from 'framer-motion';
import { Video, Shield, Users, MessageCircle } from 'lucide-react';
import image1 from "@/assets/image-1.png";
import image2 from "@/assets/image-2.png";
import image3 from "@/assets/image-3.png";
import image4 from "@/assets/image-4.png";

const features = [
  {
    icon: Video,
    title: 'HD Video Calls',
    desc: 'Crystal clear peer-to-peer video powered by WebRTC.',
    image: image1,
  },
  {
    icon: Shield,
    title: 'Secure Meetings',
    desc: 'End-to-end signaling with RLS protected database.',
    image: image4,
  },
  {
    icon: Users,
    title: 'Live Participants',
    desc: 'Track who joined and left in real-time.',
    image:image2,
  },
  {
    icon: MessageCircle,
    title: 'Instant Chat',
    desc: 'In-meeting real-time messaging system.',
    image: image3,
  },
];

export default function FeaturesSection() {
  return (
    <section className="mt-24 space-y-16">
      <h2 className="text-3xl font-bold text-center">
        Why Choose Aura Conference?
      </h2>

      <div className="grid gap-12 sm:grid-cols-2">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass-strong rounded-xl p-6 shadow-glow"
          >
            <div className="flex items-center gap-3 mb-3">
              <f.icon className="text-primary h-6 w-6" />
              <h3 className="font-semibold text-lg">{f.title}</h3>
            </div>

            <p className="text-muted-foreground mb-4">{f.desc}</p>

            {/* Replace with your real screenshots */}
            <img
              src={f.image}
              alt={f.title}
              className="rounded-lg border border-border/50"
            />
          </motion.div>
        ))}
      </div>
    </section>
  );
}