import { Boxes, Database, GitFork, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { PageFooter } from '../components/layout/PageFooter';
import { HeroSection } from '../components/dashboard/HeroSection';
import { AlgorithmCards } from '../components/dashboard/AlgorithmCards';
import { LearningProgression } from '../components/dashboard/LearningProgression';
import { ResearchHighlights } from '../components/dashboard/ResearchHighlights';
import { MetricCard } from '../components/common/MetricCard';
import { SectionHeader } from '../components/common/SectionHeader';
import { Reveal } from '../components/common/Reveal';

export default function Overview() {
  return (
    <PageContainer>
      <HeroSection />

      <section className="mt-10" aria-labelledby="key-metrics-heading">
        <h2 id="key-metrics-heading" className="sr-only">
          Key dataset and study metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Total samples" value={569} hint="Labelled observations in WDBC" icon={<Database className="h-4 w-4" />} />
          <MetricCard label="Input features" value={30} hint="10 measurements × 3 summaries" icon={<Layers className="h-4 w-4" />} accent="cyan" />
          <MetricCard label="Classification classes" value={2} hint="Malignant and benign" icon={<GitFork className="h-4 w-4" />} accent="success" />
          <MetricCard label="Algorithms evaluated" value={5} hint="Trees, bagging and boosting" icon={<Boxes className="h-4 w-4" />} accent="accent" />
        </div>
      </section>

      <Reveal className="mt-16">
        <SectionHeader
          eyebrow="Algorithm atlas"
          title="Five ways to grow a decision"
          description="Start with one tree, then see how bagging and boosting change the way errors are handled."
          actions={
            <Link to="/learn/algorithms" className="link-quiet">
              Compare the families
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />
        <div className="mt-7">
          <AlgorithmCards />
        </div>
      </Reveal>

      <Reveal className="mt-16">
        <SectionHeader
          eyebrow="Learning progression"
          title="From a single split to a collective decision"
          description="A conceptual path through the four stages this project investigates."
        />
        <div className="mt-7">
          <LearningProgression />
        </div>
      </Reveal>

      <Reveal className="mt-16">
        <SectionHeader
          eyebrow="Research highlights"
          title="The ideas behind the experiments"
          description="Four principles that explain why ensembles work, and when they can still fail."
        />
        <div className="mt-7">
          <ResearchHighlights />
        </div>
      </Reveal>

      <PageFooter />
    </PageContainer>
  );
}
