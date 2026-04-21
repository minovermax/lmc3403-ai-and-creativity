import React, { useMemo, useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BookOpen, Sparkles, Layers, Scale, PenTool } from "lucide-react";

const sections = [
  {
    id: "stakes",
    label: "Introduction",
    title: "Creativity is being redistributed across the process.",
    text:
      "As generative AI becomes integrated into writing, design, and problem solving, the central question is no longer whether AI belongs in creative work. The question is how AI shifts creative labor away from drafting everything independently and toward direction, selection, refinement, and evaluation.",
    icon: BookOpen,
  },
  {
    id: "collaboration",
    label: "Breakthrough",
    title: "AI is increasingly framed as a collaborator rather than a substitute.",
    text:
      "Recent research moves away from the false binary of human versus machine. Instead, AI is treated as part of a co-creative system: useful for generating ideas, processing information, and handling routine tasks while humans retain standards, interpretation, and judgment.",
    icon: Sparkles,
  },
  {
    id: "tradeoff",
    label: "Tradeoff",
    title: "Productivity and quality can rise even as originality narrows.",
    text:
      "The literature repeatedly identifies the same tension. AI can improve speed, usability, value, and apparent quality, while also reducing average novelty and collective diversity when large numbers of users draw from similar model-based suggestions.",
    icon: Scale,
  },
  {
    id: "controversies",
    label: "Controversies",
    title: "The debate extends beyond output quality.",
    text:
      "Questions of homogenization, authorship, and human agency complicate the story. Even when AI functions as a capable collaborator, uncertainty remains about who receives credit, whether users remain active decision-makers, and what happens when the struggle that often produces originality is bypassed too easily.",
    icon: Layers,
  },
  {
    id: "gaps",
    label: "Research gap",
    title: "What matters most may be what current studies do not yet track.",
    text:
      "Most current work measures immediate outputs: quality, novelty, productivity, or user perception. The deeper unanswered question is longitudinal. Does repeated AI use scaffold stronger creative judgment over time, or gradually weaken the independent capacity to generate and revise ideas?",
    icon: PenTool,
  },
];

const sourceCards = [
  {
    author: "Boussioux et al. (2024)",
    finding: "Human-AI collaboration increased value and overall quality, while human-only crowds remained more novel on average.",
  },
  {
    author: "Doshi & Hauser (2024)",
    finding: "AI assistance improved individual story quality but reduced collective diversity across outputs.",
  },
  {
    author: "Zhou & Lee (2024)",
    finding: "Text-to-image AI increased productivity and evaluation scores, but average novelty declined even as peak content novelty rose.",
  },
  {
    author: "Ivcevic & Grandinetti (2024)",
    finding: "AI can support creativity across the four c's, but support is not the same as long-term creative development.",
  },
  {
    author: "Zhang et al. (2025)",
    finding: "AI increasingly acts as an active participant in creative processes rather than a passive tool.",
  },
];

const comparisonRows = [
  {
    dimension: "Idea generation",
    humanLabel: "narrower start",
    aiLabel: "more initial options",
    humanStrength: 36,
    aiStrength: 84,
  },
  {
    dimension: "Speed",
    humanLabel: "slower build",
    aiLabel: "faster drafting",
    humanStrength: 28,
    aiStrength: 90,
  },
  {
    dimension: "Practical value",
    humanLabel: "develops gradually",
    aiLabel: "more immediate utility",
    humanStrength: 42,
    aiStrength: 78,
  },
  {
    dimension: "Average novelty",
    humanLabel: "more divergence",
    aiLabel: "more patterned",
    humanStrength: 82,
    aiStrength: 38,
  },
  {
    dimension: "Collective diversity",
    humanLabel: "wider range",
    aiLabel: "more convergence",
    humanStrength: 86,
    aiStrength: 34,
  },
];

const creativeWords = [
  "draft",
  "selection",
  "revision",
  "judgment",
  "pattern",
  "novelty",
  "diversity",
  "prompt",
  "variation",
  "refinement",
  "agency",
  "authorship",
];

const humanPathNodes = [
  { x: 50, y: 10 },
  { x: 22, y: 24 },
  { x: 46, y: 30 },
  { x: 78, y: 24 },
  { x: 14, y: 46 },
  { x: 34, y: 54 },
  { x: 58, y: 50 },
  { x: 84, y: 64 },
  { x: 20, y: 78 },
  { x: 48, y: 82 },
  { x: 72, y: 96 },
  { x: 36, y: 114 },
];

const aiPathNodes = [
  { x: 50, y: 12 },
  { x: 50, y: 32 },
  { x: 50, y: 52 },
  { x: 50, y: 72 },
  { x: 50, y: 92 },
  { x: 50, y: 112 },
];

const NODE_RADIUS = 5.8;

const humanPathEdges = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [1, 5],
  [2, 5],
  [2, 6],
  [3, 6],
  [3, 7],
  [4, 8],
  [5, 9],
  [6, 9],
  [7, 10],
  [8, 11],
  [9, 11],
  [9, 10],
];

const aiPathEdges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
];

function getTrimmedSegment(
  a: { x: number; y: number },
  b: { x: number; y: number },
  radius = NODE_RADIUS
) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;

  return {
    x1: a.x + ux * radius,
    y1: a.y + uy * radius,
    x2: b.x - ux * radius,
    y2: b.y - uy * radius,
  };
}

function GradientOrb({ className = "" }: { className?: string }) {
  return (
    <div
      className={`absolute rounded-full blur-3xl opacity-30 bg-gradient-to-br from-slate-300 via-slate-400 to-zinc-300 ${className}`}
    />
  );
}

function SectionBlock({
  label,
  title,
  text,
  icon: Icon,
}: {
  label: string;
  title: string;
  text: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.6 }}
      className="grid gap-6 lg:grid-cols-[120px_minmax(0,1fr)] items-start"
    >
      <div className="flex lg:justify-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-300 bg-white/75 shadow-sm backdrop-blur">
          <Icon className="h-6 w-6 text-slate-700" />
        </div>
      </div>
      <Card className="rounded-3xl border-slate-200 bg-white/85 shadow-xl shadow-slate-200/40 backdrop-blur">
        <CardContent className="p-8 md:p-10">
          <Badge variant="secondary" className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-700">
            {label}
          </Badge>
          <h2 className="mt-4 text-2xl md:text-4xl font-semibold tracking-tight text-slate-950">
            {title}
          </h2>
          <p className="mt-5 max-w-3xl text-base md:text-lg leading-8 text-slate-700">
            {text}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function FloatingTerms() {
  return (
    <div className="relative h-[340px] overflow-hidden rounded-[2rem] border border-slate-200 bg-white/70 p-6 shadow-2xl shadow-slate-300/30 backdrop-blur">
      {creativeWords.map((word, index) => {
        const top = 10 + ((index * 23) % 74);
        const left = 6 + ((index * 11) % 78);
        return (
          <motion.div
            key={word}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{
              opacity: [0.35, 0.8, 0.45],
              y: [0, -10, 0],
            }}
            transition={{
              duration: 4 + (index % 4),
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.15,
            }}
            className="absolute rounded-full border border-slate-200 bg-white/85 px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-slate-600"
            style={{ top: `${top}%`, left: `${left}%` }}
          >
            {word}
          </motion.div>
        );
      })}
      <div className="absolute inset-x-6 bottom-6 rounded-3xl border border-slate-200 bg-slate-950/95 p-5 text-white shadow-lg">
        <p className="text-sm md:text-base leading-7 text-slate-100">
          AI does not remove the human from creativity. It changes where human creativity is exercised.
        </p>
      </div>
    </div>
  );
}

function HumanPathVisual({ isInView }: { isInView: boolean }) {
  return (
    <div className="h-full min-h-0 w-full overflow-hidden rounded-[1.2rem] bg-white/55">
      <svg viewBox="0 0 100 124" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
        {humanPathEdges.map(([from, to], index) => {
          const segment = getTrimmedSegment(humanPathNodes[from], humanPathNodes[to]);
          return (
            <motion.line
              key={`${from}-${to}`}
              x1={segment.x1}
              y1={segment.y1}
              initial={{ x2: segment.x1, y2: segment.y1, opacity: 0.22 }}
              animate={
                isInView
                  ? { x2: segment.x2, y2: segment.y2, opacity: 1 }
                  : { x2: segment.x1, y2: segment.y1, opacity: 0.22 }
              }
              transition={{ duration: 0.75, delay: index * 0.08, ease: "easeInOut" }}
              stroke="rgb(148 163 184)"
              strokeWidth="2.1"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}

        {humanPathNodes.map((node, index) => (
          <g key={index} transform={`translate(${node.x} ${node.y})`}>
            <motion.circle
              cx="0"
              cy="0"
              r={NODE_RADIUS}
              fill="white"
              stroke="rgb(203 213 225)"
              strokeWidth="1.7"
              vectorEffect="non-scaling-stroke"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.2, delay: 1.1 + index * 0.08, ease: "easeInOut" }}
            />
            <motion.text
              x="0"
              y="0.8"
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="7.2"
              fontWeight="700"
              fill="rgb(51 65 85)"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.14, delay: 1.22 + index * 0.08, ease: "easeInOut" }}
            >
              ✓
            </motion.text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function AIPathVisual({ isInView }: { isInView: boolean }) {
  return (
    <div className="h-full min-h-0 w-full overflow-hidden rounded-[1.2rem] bg-white/55">
      <svg viewBox="0 0 100 124" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
        {aiPathEdges.map(([from, to], index) => {
          const segment = getTrimmedSegment(aiPathNodes[from], aiPathNodes[to]);
          return (
            <motion.line
              key={`${from}-${to}`}
              x1={segment.x1}
              y1={segment.y1}
              initial={{ x2: segment.x1, y2: segment.y1, opacity: 0.24 }}
              animate={
                isInView
                  ? { x2: segment.x2, y2: segment.y2, opacity: 1 }
                  : { x2: segment.x1, y2: segment.y1, opacity: 0.24 }
              }
              transition={{ duration: 0.95, delay: index * 0.12, ease: "easeInOut" }}
              stroke="rgb(148 163 184)"
              strokeWidth="2.2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}

        {aiPathNodes.map((node, index) => (
          <g key={index} transform={`translate(${node.x} ${node.y})`}>
            <motion.circle
              cx="0"
              cy="0"
              r={NODE_RADIUS}
              fill="white"
              stroke="rgb(203 213 225)"
              strokeWidth="1.7"
              vectorEffect="non-scaling-stroke"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.18, delay: 0.82 + index * 0.12, ease: "easeInOut" }}
            />
            <motion.text
              x="0"
              y="0.8"
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="7.2"
              fontWeight="700"
              fill="rgb(51 65 85)"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.12, delay: 0.94 + index * 0.12, ease: "easeInOut" }}
            >
              ✓
            </motion.text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function HomogenizationField() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.35 });

  return (
    <div ref={sectionRef} className="grid gap-6 lg:grid-cols-3 items-stretch">
      <Card className="h-full rounded-3xl border-slate-200 bg-white/90 shadow-xl shadow-slate-200/40">
        <CardContent className="flex h-full flex-col p-8 md:p-10">
          <h3 className="text-2xl md:text-3xl font-semibold text-slate-950">Outputs can broaden, then begin to converge.</h3>
          <p className="mt-4 text-slate-700 leading-7">
            The issue is not whether AI can generate more possibilities. It can. The concern raised in the literature is that those possibilities may begin to cluster around similar structures when many users rely on the same model-based starting points.
          </p>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            This contrast is interpretive rather than absolute: human-led work tends to preserve broader divergence, while AI-assisted work more often risks convergence at the collective level.
          </p>
        </CardContent>
      </Card>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.45 }}
        className="h-full"
      >
        <Card className="h-full overflow-hidden rounded-3xl border-slate-200 bg-white/90 shadow-lg shadow-slate-200/40">
          <CardContent className="flex h-full flex-col p-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Human-led tendency</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">More varied exploration</p>
            </div>
            <div className="mt-5 flex-1 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-3 min-h-[420px]">
              <HumanPathVisual isInView={isInView} />
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Multiple branches, detours, and recombination across the path.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="h-full"
      >
        <Card className="h-full overflow-hidden rounded-3xl border-slate-200 bg-white/90 shadow-lg shadow-slate-200/40">
          <CardContent className="flex h-full flex-col p-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">AI-assisted tendency</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">More standardized output</p>
            </div>
            <div className="mt-5 flex-1 rounded-[1.5rem] border border-slate-200 bg-slate-100 p-3 min-h-[420px]">
              <AIPathVisual isInView={isInView} />
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              A cleaner top-down route with repeated checkpoints along one path.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function EdgeComparison() {
  return (
    <Card className="rounded-3xl border-slate-200 bg-white/90 shadow-xl shadow-slate-200/40 overflow-hidden">
      <CardContent className="p-8 md:p-10">
        <div className="max-w-3xl">
          <h3 className="text-2xl md:text-3xl font-semibold text-slate-950">Recurring differences across the literature</h3>
          <p className="mt-4 text-slate-700 leading-7">
            Rather than a simple win-loss model, the studies point to different areas of relative advantage. Each row below shows where the literature more often gives the edge.
          </p>
        </div>

        <div className="mt-8 space-y-5">
          {comparisonRows.map((row, index) => (
            <motion.div
              key={row.dimension}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4 md:p-5 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-4">
                <h4 className="text-sm md:text-base font-semibold text-slate-900">{row.dimension}</h4>
                <span className="text-[11px] uppercase tracking-[0.16em] text-slate-500">relative edge</span>
              </div>

              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  <span>Human-led</span>
                  <span>AI-assisted</span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-3 md:p-4 overflow-hidden">
                  <div className="grid grid-cols-2 gap-3 items-center">
                    <div className="min-w-0">
                      <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-slate-900/85 origin-left"
                          style={{ width: `${row.humanStrength}%` }}
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.7 }}
                          transition={{ duration: 0.7, delay: 0.28 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                      <p className="mt-2 truncate text-xs text-slate-600">{row.humanLabel}</p>
                    </div>

                    <div className="min-w-0">
                      <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                        <motion.div
                          className="ml-auto h-full rounded-full bg-slate-900/85 origin-right"
                          style={{ width: `${row.aiStrength}%` }}
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.7 }}
                          transition={{ duration: 0.7, delay: 0.28 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                      <p className="mt-2 truncate text-right text-xs text-slate-600">{row.aiLabel}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function SourceGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {sourceCards.map((item, index) => (
        <motion.div
          key={item.author}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: index * 0.05 }}
        >
          <Card className="h-full rounded-3xl border-slate-200 bg-white/90 shadow-lg shadow-slate-200/40">
            <CardContent className="p-6">
              <p className="text-sm font-semibold text-slate-900">{item.author}</p>
              <Separator className="my-4" />
              <p className="text-sm leading-7 text-slate-700">{item.finding}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

export default function AICreativitySite() {
  const { scrollYProgress } = useScroll();
  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const heroY = useTransform(scrollYProgress, [0, 0.25], [0, -30]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0.72]);

  const navItems = useMemo(
    () => [
      { id: "hero", label: "Thesis" },
      ...sections.map((s) => ({ id: s.id, label: s.label })),
      { id: "visual", label: "Patterns" },
      { id: "comparison", label: "Comparison" },
      { id: "takeaway", label: "Takeaway" },
      { id: "sources", label: "Sources" },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.95),_rgba(241,245,249,1)_40%,_rgba(226,232,240,1)_100%)] text-slate-900">
      <div className="fixed left-0 top-0 z-50 h-1 w-full bg-slate-200/70">
        <motion.div style={{ width: progressWidth }} className="h-full bg-slate-900" />
      </div>

      <GradientOrb className="left-[-80px] top-20 h-72 w-72" />
      <GradientOrb className="right-[-40px] top-[480px] h-80 w-80" />
      <GradientOrb className="left-[20%] bottom-20 h-72 w-72" />

      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <h1 className="text-base md:text-lg font-semibold tracking-tight">AI and Creativity: A Double-Edged Sword</h1>
          <nav className="hidden xl:flex items-center gap-2">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs uppercase tracking-[0.14em] text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 lg:px-10">
        <section id="hero" className="grid min-h-[88vh] items-center py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <motion.div style={{ y: heroY, opacity: heroOpacity }} className="max-w-3xl">
            <h2 className="text-5xl font-semibold tracking-tight text-slate-950 md:text-7xl md:leading-[1.02]">
              AI and Creativity:
              <span className="block text-slate-600">A Double-Edged Sword</span>
            </h2>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-700 md:text-xl md:leading-9">
              Artificial intelligence expands ideation, accelerates production, and increases practical value, but it can also compress originality, reduce collective diversity, and complicate authorship.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.12 }}
            className="mt-12 lg:mt-0"
          >
            <FloatingTerms />
          </motion.div>
        </section>

        <section className="space-y-16 pb-10 pt-8 md:space-y-24">
          {sections.map((section) => (
            <section id={section.id} key={section.id} className="scroll-mt-28">
              <SectionBlock {...section} />
            </section>
          ))}
        </section>

        <section id="visual" className="scroll-mt-28 py-12 md:py-20">
          <HomogenizationField />
        </section>

        <section id="comparison" className="scroll-mt-28 py-12 md:py-20">
          <EdgeComparison />
        </section>

        <section id="takeaway" className="scroll-mt-28 py-12 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="overflow-hidden rounded-[2rem] border-slate-200 bg-slate-950 text-white shadow-2xl shadow-slate-400/20">
              <CardContent className="p-8 md:p-12">
                <h2 className="max-w-4xl text-3xl md:text-5xl font-semibold tracking-tight leading-tight text-white">
                  The future of creativity depends less on whether AI is creative and more on whether humans remain creatively active while using it.
                </h2>
                <p className="mt-6 max-w-3xl text-base md:text-lg leading-8 text-slate-300">
                  The synthesis does not support a simple conclusion that AI either helps or harms creativity. Instead, the literature shows that AI redistributes creative labor. It can make the process faster, broader, and more practical, but the long-term value of that shift depends on whether human creators continue to exercise judgment, divergence, and refinement rather than delegating those capacities away.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </section>

        <section id="sources" className="scroll-mt-28 py-12 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="mb-10 max-w-3xl"
          >
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-slate-950">
              Works Cited
            </h2>
            <p className="mt-5 text-base md:text-lg leading-8 text-slate-700">
              These studies ground the synthesis argument that AI expands ideation and practical value while also placing pressure on novelty, diversity, and authorship.
            </p>
          </motion.div>

          <SourceGrid />

          <Card className="mt-8 rounded-3xl border-slate-200 bg-white/90 shadow-lg shadow-slate-200/40">
            <CardContent className="p-8 md:p-10">
              <div className="space-y-4 text-sm md:text-[15px] leading-7 text-slate-700">
                <p>Boussioux, Léonard, Jacqueline N. Lane, Miaomiao Zhang, Vladimir Jacimovic, and Karim R. Lakhani. 2024. “The Crowdless Future? Generative AI and Creative Problem-Solving.” <em>Organization Science</em> 35 (5): 1589-1607. https://doi.org/10.1287/orsc.2023.18430.</p>
                <p>Doshi, Anil R., and Oliver P. Hauser. 2024. “Generative AI Enhances Individual Creativity but Reduces the Collective Diversity of Novel Content.” <em>Science Advances</em> 10 (28): eadn5290. https://doi.org/10.1126/sciadv.adn5290.</p>
                <p>Ivcevic, Zorana, and Mike Grandinetti. 2024. “Artificial Intelligence as a Tool for Creativity.” <em>Journal of Creativity</em> 34 (2): 100079. https://doi.org/10.1016/j.yjoc.2024.100079.</p>
                <p>Zhang, Chenchen, Yong Shao, Yuan Yuan, and Wangbing Shen. 2025. “Artificial Intelligence Reshapes Creativity: A Multidimensional Evaluation.” <em>PsyCh Journal</em> 14 (6): 831-840. https://doi.org/10.1002/pchj.70042.</p>
                <p>Zhou, Eric, and Dokyun Lee. 2024. “Generative Artificial Intelligence, Human Creativity, and Art.” <em>PNAS Nexus</em> 3 (3): pgae052. https://doi.org/10.1093/pnasnexus/pgae052.</p>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
