import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, FlaskConical, Layers } from 'lucide-react';
import ParticleRays from '../reactbits/ParticleRays';
import { DatasetOverview } from './DatasetOverview';

export function HeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden rounded-panel border border-white/[0.08] bg-[#0A0C12]">
      <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-32 -top-48 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.16),transparent_65%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-56 left-1/4 h-[420px] w-[620px] rounded-full bg-[radial-gradient(ellipse,rgba(103,232,249,0.07),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[64%] opacity-80 lg:block" aria-hidden="true">
        <ParticleRays
          color="#A78BFA"
          particleColor="#67E8F9"
          intensity={0.62}
          spread={0.9}
          length={1}
          originX={0.72}
          angle={-13}
          rayCount={9}
          particleCount={9000}
          speed={0.42}
          sparkle={0.75}
          rippleStrength={0.65}
          intro={!reduceMotion}
          introDuration={2}
        />
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#0A0C12_0%,rgba(10,12,18,0.94)_36%,rgba(10,12,18,0.4)_62%,rgba(10,12,18,0.12)_100%)] max-lg:bg-[linear-gradient(180deg,rgba(10,12,18,0.5)_0%,rgba(10,12,18,0.82)_55%,#0A0C12_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 grid gap-10 px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 xl:grid-cols-12 xl:gap-12 xl:px-14 xl:py-16">
        <div className="flex flex-col justify-center xl:col-span-7">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex w-fit items-center gap-2.5 rounded-full border border-white/[0.1] bg-white/[0.035] px-3 py-1.5 backdrop-blur"
          >
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-copy-secondary">
              Ensemble learning · WDBC benchmark
            </span>
          </motion.div>

          <motion.h2
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-[760px] text-balance text-[38px] font-semibold leading-[1.02] tracking-[-0.05em] text-copy sm:text-[52px] lg:text-[58px] xl:text-[66px]"
          >
            Understanding the power of{' '}
            <span className="relative inline-block whitespace-nowrap text-[#C9BBFF]">
              collective learning.
              <svg
                className="absolute -bottom-1.5 left-0 h-2.5 w-full text-accent/50 sm:-bottom-2"
                viewBox="0 0 320 10"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden="true"
              >
                <path d="M2 7.5C58 2.5 138 2 318 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
          </motion.h2>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-[600px] text-[15px] leading-[1.75] text-copy-secondary sm:text-base"
          >
            Explore how decision trees evolve into powerful ensemble classifiers through bagging and boosting. Evaluate
            multiple algorithms, investigate their performance, and understand the science behind model selection.
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link to="/learn/algorithms" className="btn-primary group">
              <Layers className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
              Explore Algorithms
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link to="/laboratory" className="btn-secondary group">
              <FlaskConical className="h-4 w-4 text-accent" strokeWidth={1.9} aria-hidden="true" />
              Open Model Laboratory
            </Link>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.13em] text-copy-muted"
          >
            <span>5 algorithms</span>
            <span className="hidden h-3 w-px bg-white/10 sm:block" aria-hidden="true" />
            <span>1 benchmark dataset</span>
            <span className="hidden h-3 w-px bg-white/10 sm:block" aria-hidden="true" />
            <span>30 input features</span>
          </motion.div>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center xl:col-span-5"
        >
          <div className="w-full xl:ml-auto xl:max-w-[420px]">
            <DatasetOverview />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
