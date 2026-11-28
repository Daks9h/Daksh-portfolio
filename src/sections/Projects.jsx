import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import { GithubIcon } from '../components/SocialIcons';
import { portfolioData } from '../data/portfolioData';
import LaserButton from '../components/LaserButton';

export default function Projects() {
  const [filter, setFilter] = useState('ALL');
  const [expandedWorkflow, setExpandedWorkflow] = useState({});

  const toggleWorkflow = (id) => {
    setExpandedWorkflow((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredProjects = portfolioData.projects.filter((p) => {
    if (filter === 'ALL') return true;
    return p.category === filter;
  });

  return (
    <section id="projects" className="pt-2 pb-12 relative">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6 sm:mb-8 gap-3">
          <h2 className="section-title">
            FEATURED PROJECTS
          </h2>

          {/* Filter Navigation */}
          <div className="flex flex-wrap items-center justify-center gap-2 p-1 bg-[#111622] rounded-lg border border-white/[0.06]">
            {['ALL', 'AI', 'FULLSTACK'].map((tab) => (
              <LaserButton
                key={tab}
                size="sm"
                isActive={filter === tab}
                variant={filter === tab ? 'cyan' : 'white'}
                onClick={() => setFilter(tab)}
              >
                {tab === 'AI' ? 'AI / RAG' : tab === 'FULLSTACK' ? 'Full Stack' : 'All Projects'}
              </LaserButton>
            ))}
          </div>
        </div>

        {/* Projects Grid - 2 columns fitting cleanly in viewport */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
          {filteredProjects.map((proj) => {
            const isWorkflowOpen = !!expandedWorkflow[proj.id];
            return (
              <div
                key={proj.id}
                className="cyber-card rounded-xl border border-white/[0.08] overflow-hidden flex flex-col justify-between group shadow-lg"
              >
                {/* Dedicated Project Image Space */}
                <div className={`h-36 sm:h-44 lg:h-48 w-full relative bg-gradient-to-br ${proj.imagePlaceholderColor} border-b border-white/[0.08] overflow-hidden flex items-center justify-center shrink-0`}>
                  {proj.image ? (
                    <img
                      src={proj.image}
                      alt={`${proj.title} preview`}
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full relative flex flex-col items-center justify-center gap-2 bg-[#07090e]/40">
                      <div
                        className="absolute inset-0 opacity-20 pointer-events-none"
                        style={{
                          backgroundImage:
                            'linear-gradient(to right, rgba(56,189,248,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.18) 1px, transparent 1px)',
                          backgroundSize: '24px 24px',
                        }}
                      />
                      <div className="relative z-10 flex flex-col items-center gap-1.5 text-slate-400/80">
                        <div className="p-2.5 rounded-lg bg-[#0d111a]/80 border border-white/[0.08] group-hover:border-cyan-500/30 transition-colors">
                          <ImageIcon className="w-5 h-5 text-cyan-400/70" />
                        </div>
                        <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">
                          {proj.title} // PREVIEW SPACE
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Top Meta & Status */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-[11px] font-semibold text-cyan-200 bg-[#07090e]/80 px-2 py-0.5 rounded-md border border-white/[0.08]">
                        {proj.id.replace('_', ' ')} • {proj.year}
                      </span>
                      <span className="font-mono text-[10px] font-medium text-emerald-300 bg-[#07090e]/80 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        Deployed
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <div className="mb-2">
                      <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight group-hover:text-cyan-300 transition-colors leading-tight">
                        {proj.title}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5 font-medium line-clamp-1">
                        {proj.subtitle}
                      </p>
                    </div>

                    <p className="text-slate-300 text-xs sm:text-[13px] leading-snug mb-3 line-clamp-3">
                      {proj.description}
                    </p>

                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-1.5">
                      {proj.tags.slice(0, 5).map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono text-cyan-300 bg-[#111622] border border-white/[0.06] rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                      {proj.tags.length > 5 && (
                        <span className="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono text-slate-400 bg-[#111622] rounded-md">
                          +{proj.tags.length - 5}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Architecture Workflow Collapsible */}
                  <div className="border-t border-white/[0.06] pt-2.5">
                    <LaserButton
                      onClick={() => toggleWorkflow(proj.id)}
                      size="sm"
                      variant="cyan"
                      className="w-full !justify-between"
                    >
                      <span className="font-medium flex items-center gap-2 text-xs">
                        <Layers className="w-3.5 h-3.5" />
                        {isWorkflowOpen ? 'Hide Architecture Pipeline' : 'View Architecture Pipeline'}
                      </span>
                      {isWorkflowOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </LaserButton>

                    {isWorkflowOpen && (
                      <div className="mt-2.5 p-3 bg-[#07090e] rounded-lg border border-white/[0.06] space-y-2 text-xs font-mono animate-fadeIn">
                        {proj.workflowSteps.map((s) => (
                          <div key={s.step} className="flex items-start gap-2 pt-1 border-t border-white/[0.04] first:border-0 first:pt-0">
                            <span className="text-cyan-400 font-bold">[{s.step}]</span>
                            <div>
                              <span className="text-slate-200 font-medium block">{s.name}</span>
                              <span className="text-slate-400 text-[11px] font-sans leading-normal block">{s.detail}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions / Links */}
                  <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-xs font-mono">
                    <a
                      href={proj.github}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors"
                    >
                      <GithubIcon className="w-4 h-4" />
                      <span>Source Code</span>
                    </a>

                    <LaserButton
                      href={proj.liveDemo}
                      target="_blank"
                      rel="noreferrer"
                      size="sm"
                      variant="white"
                    >
                      <span>Preview</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </LaserButton>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
