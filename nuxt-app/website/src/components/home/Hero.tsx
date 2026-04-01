import * as React from "react";
import { motion } from "framer-motion";

interface HeroProps {
  backgroundUrl?: string;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
  strongVignette?: boolean;
}

export default function Hero({
                               backgroundUrl,
                               title,
                               subtitle,
                               children,
                               strongVignette = false,
                             }: HeroProps) {
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    if (!backgroundUrl) return;
    const img = new Image();
    img.src = backgroundUrl;
    img.onload = () => setLoaded(true);
  }, [backgroundUrl]);

  return (
    <section className="relative isolate md:rounded-3xl overflow-hidden">
      {backgroundUrl && loaded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: `url('${backgroundUrl}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      )}

      <div
        className="
          absolute inset-0 -z-10
          bg-gradient-to-b
          from-black/55 via-black/35 to-background/45
          dark:from-black/65 dark:via-black/50 dark:to-background/95
        "
      />

      <div
        className={`
          pointer-events-none absolute inset-0 -z-10
          ${
          strongVignette
            ? "bg-[radial-gradient(1200px_600px_at_center,transparent,rgba(0,0,0,0.35))]"
            : "bg-[radial-gradient(900px_480px_at_center,transparent,rgba(0,0,0,0.25))]"
        }
        `}
      />

      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 md:pt-24 pb-10 sm:pb-16">
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-white text-3xl sm:text-4xl md:text-5xl font-bold drop-shadow"
          >
            {title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="text-white/85 text-base sm:text-lg md:text-xl mt-2 max-w-2xl mx-auto drop-shadow"
          >
            {subtitle}
          </motion.p>
        </div>

        <div className="mt-6 sm:mt-8">{children}</div>
      </div>
    </section>
  );
}
