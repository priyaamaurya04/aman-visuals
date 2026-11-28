import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Clock, Film, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { CaseStudyModal } from './CaseStudyModal';
import { usePortfolio } from '../context/PortfolioContext';
import { getAutoThumbnail, parseVideoUrl } from '../utils/videoUtils';
import { normalizeImageSrc } from '../utils/imageUtils';
import type { Project } from '../types';

/** Best still image for a project: its own poster, else one taken from the video link. */
function thumbnailCandidates(project: Project): string[] {
  const list: string[] = [];
  const poster = normalizeImageSrc(project.posterUrl);
  if (poster) list.push(poster);
  const parsed = parseVideoUrl(project.videoUrl);
  if (parsed.source === 'youtube' && parsed.videoId) {
    list.push(`https://i.ytimg.com/vi/${parsed.videoId}/maxresdefault.jpg`);
  }
  const auto = getAutoThumbnail(project.videoUrl);
  if (auto) list.push(auto);
  return list;
}

/**
 * Static thumbnail for a portfolio card (no playback). Tries each candidate image in turn; for a
 * direct video file with no poster it shows the video's first frame without playing it.
 */
const ProjectThumbnail: React.FC<{ project: Project }> = ({ project }) => {
  const candidates = thumbnailCandidates(project);
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [project.posterUrl, project.videoUrl]);

  const imgClass =
    'absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-105 filter brightness-[0.85] group-hover:brightness-100 contrast-[1.08]';

  if (index < candidates.length) {
    return (
      <img
        src={candidates[index]}
        alt={project.title}
        loading="lazy"
        onError={() => setIndex((i) => i + 1)}
        className={imgClass}
      />
    );
  }

  const parsed = parseVideoUrl(project.videoUrl);
  if (parsed.type === 'direct' && parsed.directUrl) {
    return (
      <video
        src={`${parsed.directUrl}#t=0.1`}
        muted
        playsInline
        preload="metadata"
        className={`${imgClass} pointer-events-none`}
      />
    );
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-900 to-black">
      <Film className="w-12 h-12 text-zinc-700" />
    </div>
  );
};

export const SelectedWork: React.FC = () => {
  const { projects } = usePortfolio();
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId) || null;

  if (projects.length === 0) {
    return null;
  }

  return (
    <section id="selected-work" className="py-28 px-4 sm:px-6 md:px-12 bg-[#070709] relative overflow-hidden">
      {/* Section Header with Upward Animated Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto mb-14"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-zinc-800/80 pb-6 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 font-mono text-xs tracking-[0.2em] uppercase mb-2">
              <Film className="w-3.5 h-3.5" />
              <span>PORTFOLIO ARCHIVE // 2023 - 2025</span>
            </div>
            <h2 className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl text-white tracking-tight uppercase">
              SELECTED WORK
            </h2>
          </div>
          <p className="text-zinc-400 font-sans text-xs sm:text-sm max-w-md leading-relaxed">
            Long-form narrative films, commercials, and festival cinema edited with surgical timing, master color grades, and multi-stem audio design.
          </p>
        </div>
      </motion.div>

      {/* Cinematic Media Project Cards List */}
      <div className="max-w-7xl mx-auto space-y-16">
        {projects.map((project) => {
          const isHovered = hoveredProjectId === project.id;

          return (
            <div
              key={project.id}
              onClick={() => setActiveProjectId(project.id)}
              onMouseEnter={() => setHoveredProjectId(project.id)}
              onMouseLeave={() => setHoveredProjectId(null)}
              className="group relative w-full rounded-2xl overflow-hidden border border-zinc-800 hover:border-amber-400/50 bg-[#0c0c10] transition-all duration-500 cursor-pointer shadow-[0_10px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_rgba(245,158,11,0.12)]"
            >
              {/* Film Sprocket Strip Border Aesthetic on Top */}
              <div className="h-4 w-full bg-zinc-950/80 border-b border-zinc-800/60 flex items-center justify-between px-4 overflow-hidden pointer-events-none">
                <div className="flex space-x-3">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="w-2.5 h-1.5 rounded-xs bg-zinc-800/80" />
                  ))}
                </div>
                <span className="text-[9px] font-mono tracking-widest text-zinc-400">
                  {project.number} // 23.98FPS // {project.aspect}
                </span>
                <div className="flex space-x-3">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="w-2.5 h-1.5 rounded-xs bg-zinc-800/80" />
                  ))}
                </div>
              </div>

              {/* Massive Cinematic Media Container */}
              <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-zinc-950">
                <ProjectThumbnail project={project} />

                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c10] via-transparent to-black/25 pointer-events-none" />

                {/* Play button: click the thumbnail to watch the video */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className={`flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full backdrop-blur border transition-all duration-300 ${
                      isHovered
                        ? 'bg-amber-400 border-amber-400 text-zinc-950 scale-110 shadow-[0_0_35px_rgba(245,158,11,0.6)]'
                        : 'bg-black/50 border-white/30 text-white scale-100'
                    }`}
                  >
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 ml-1" fill="currentColor" />
                  </div>
                </div>

                {/* Top Badges */}
                <div className="absolute top-6 left-6 flex items-center space-x-3">
                  <span className="px-3 py-1 rounded bg-zinc-950/80 backdrop-blur border border-zinc-700 text-zinc-300 text-xs font-mono tracking-widest uppercase">
                    {project.category}
                  </span>
                  <span className="px-2.5 py-1 rounded bg-amber-500/20 backdrop-blur border border-amber-500/40 text-amber-400 text-xs font-mono font-bold tracking-widest">
                    {project.year}
                  </span>
                </div>

                <div className="absolute top-6 right-6 flex items-center space-x-1.5 px-2.5 py-1 rounded bg-zinc-950/80 backdrop-blur border border-zinc-700 text-zinc-300 text-xs font-mono">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{project.duration}</span>
                </div>
              </div>

              {/* Lower Info Bar */}
              <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#0c0c10]">
                <div>
                  <div className="flex items-center space-x-3 mb-1.5">
                    <span className="font-mono text-xs font-bold text-amber-400 tracking-wider inline-flex items-center gap-1 group-hover:text-amber-300 transition-colors">
                      <span className="text-zinc-600 font-normal">[</span>
                      {project.number}
                      <span className="text-zinc-600 font-normal">]</span>
                      <span className="text-zinc-600">—</span>
                    </span>
                    <h3 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight uppercase group-hover:text-amber-300 transition-colors">
                      {project.title}
                    </h3>
                  </div>
                  <p className="text-xs font-sans text-zinc-400">
                    CLIENT: <span className="text-zinc-200 font-medium">{project.client}</span> • ROLE: <span className="text-amber-400 font-medium">{project.role}</span>
                  </p>
                  <p className="text-sm font-sans text-zinc-300 mt-2 max-w-2xl line-clamp-2 leading-relaxed">
                    {project.tagline}
                  </p>
                </div>

                <div className="flex items-center space-x-4 self-start md:self-center">
                  <div className="hidden sm:flex flex-wrap gap-1.5">
                    {project.tools.slice(0, 2).map((tool) => (
                      <span key={tool} className="text-[10px] font-mono px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 tracking-wider">
                        {tool}
                      </span>
                    ))}
                  </div>

                  <div className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-zinc-900 border border-zinc-700 group-hover:border-amber-400 group-hover:bg-amber-400 text-zinc-300 group-hover:text-zinc-950 transition-all font-sans text-xs tracking-wider font-semibold uppercase">
                    <span>VIEW CASE STUDY</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Case Study Full Modal */}
      {activeProject && (
        <CaseStudyModal
          project={activeProject}
          onClose={() => setActiveProjectId(null)}
        />
      )}
    </section>
  );
};
