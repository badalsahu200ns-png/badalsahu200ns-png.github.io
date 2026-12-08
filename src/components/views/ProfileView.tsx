import { useState } from 'react';
import { profileData, experienceData } from '../../data/portfolioData';
import { Profile3DCard } from '../3d/Profile3DCard';
import { WorldDestinationStage3D } from '../3d/WorldDestinationStage3D';
import { Mail, MapPin, Briefcase, Globe, Sparkles, ExternalLink, ShieldCheck, ChevronRight, Play } from 'lucide-react';
import { GithubIcon } from '../icons/GithubIcon';
import { LinkedinIcon } from '../icons/LinkedinIcon';

interface ProfileViewProps {
  onNavigateToSection: (sectionId: string) => void;
  onResumeClick: () => void;
}

export function ProfileView({ onNavigateToSection, onResumeClick }: ProfileViewProps) {
  const [videoError, setVideoError] = useState(false);

  return (
    <div className="relative min-h-screen pt-24 pb-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto z-10">
      {/* Header HUD */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="inline-flex items-center gap-2 text-emerald-400 font-mono text-xs tracking-widest uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            01 // PROFILE WORLD &bull; {profileData.identityCode}
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-white tracking-tight">
            BADAL KUMAR <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-300">SAHU</span>
          </h2>
        </div>
        <div className="mt-4 sm:mt-0 font-mono text-xs text-slate-300 flex items-center gap-2">
          <img
            src="/media/profile/nameste-hi.png"
            alt="Namaste Welcome"
            className="w-8 h-8 rounded-full object-cover border border-emerald-500/40"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/images/nameste-hi.png';
            }}
          />
          <span>VERIFIED PROFESSIONAL IDENTITY</span>
        </div>
      </div>

      {/* 3D Observatory Stage */}
      <WorldDestinationStage3D
        kind="profile"
        title={profileData.supportingTitle}
        subtitle="Business Analytics · AI Strategy · AI Software Development · Generative AI · Data Analytics"
      />

      {/* 1. Executive Profile Persona Banner */}
      <div className="p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#080c14]/92 backdrop-blur-md mb-8 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Interactive 3D Card with Transparent Cutout + Amity ID Reverse */}
          <div className="md:col-span-4 flex flex-col items-center">
            <div className="w-full max-w-[280px]">
              <Profile3DCard
                cutoutSrc="/nh.png"
                imageSrc="/nh.png"
                name={profileData.name}
                identityCode={profileData.identityCode}
              />
            </div>
          </div>

          {/* Executive Overview & Telemetry Details */}
          <div className="md:col-span-8 flex flex-col justify-center text-left">
            <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{profileData.identityCode}</span>
              <span className="text-slate-600">&bull;</span>
              <span className="text-amber-300">{profileData.availability}</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2 tracking-tight">
              {profileData.name}
            </h3>
            <p className="font-mono text-xs sm:text-sm text-emerald-300 font-semibold mb-4">
              {profileData.supportingTitle}
            </p>

            <p className="text-sm text-slate-300 leading-relaxed mb-5 font-sans">
              {profileData.summary}
            </p>

            {/* Quick Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs mb-6 pt-3 border-t border-white/[0.08]">
              <div className="flex items-center gap-2 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Location: {profileData.location}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{profileData.workMode}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Briefcase className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Availability: Available for suitable opportunities</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">{profileData.workplaceStatus}</span>
              </div>
            </div>

            {/* Actions: Resume & Direct Channels */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onResumeClick}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold tracking-wider transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.25)] flex items-center gap-2 cursor-pointer"
              >
                <span>DOWNLOAD RESUME</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <a
                href={profileData.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.03] hover:border-cyan-400/50 text-slate-200 hover:text-cyan-300 font-mono text-xs transition-colors"
              >
                <LinkedinIcon className="w-4 h-4 text-cyan-400" />
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <a
                href={profileData.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.03] hover:border-emerald-400/50 text-slate-200 hover:text-emerald-300 font-mono text-xs transition-colors"
              >
                <GithubIcon className="w-4 h-4 text-emerald-400" />
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <a
                href={`mailto:${profileData.email}`}
                className="p-2.5 rounded-xl border border-white/10 bg-white/[0.02] hover:border-emerald-500/40 text-slate-300 hover:text-emerald-300 flex items-center justify-center transition-colors"
                title="Send Direct Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Verified Career Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {experienceData.impactMetrics.map((stat) => (
          <div
            key={stat.id}
            className="p-4 rounded-xl border border-white/10 bg-[#080c14]/90 backdrop-blur-md flex flex-col justify-between"
          >
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300 mb-1">
              {stat.value}
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-white tracking-wider">{stat.label}</div>
              <div className="font-mono text-[10px] text-slate-400">{stat.sublabel}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Authentic Portrait & Cinematic Walking Video Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
        <div className="md:col-span-5 p-4 rounded-2xl border border-white/10 bg-[#080c14]/90 flex flex-col">
          <div className="font-mono text-[11px] text-emerald-400 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>CINEMATIC PORTRAIT</span>
            <span className="text-slate-500">VERIFIED PHOTO</span>
          </div>
          <div className="relative flex-1 min-h-[260px] rounded-xl overflow-hidden border border-white/10 bg-black/50">
            <img
              src="/media/profile/badal-portrait.png"
              alt="Badal Kumar Sahu Portrait"
              className="w-full h-full object-cover object-top"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/media/profile/badal.png';
              }}
            />
          </div>
        </div>

        <div className="md:col-span-7 p-4 rounded-2xl border border-white/10 bg-[#080c14]/90 flex flex-col">
          <div className="font-mono text-[11px] text-amber-300 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              CINEMATIC PROFILE MOTION REEL
            </span>
            <span className="text-slate-500">AUTHENTIC MEDIA</span>
          </div>
          <div className="relative flex-1 min-h-[260px] rounded-xl overflow-hidden border border-white/10 bg-black/50">
            {!videoError ? (
              <video
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/media/cinematic/badal-walking-poster.webp"
                onError={() => setVideoError(true)}
                className="w-full h-full object-cover object-top"
              >
                <source src="/media/cinematic/badal-walking.mp4" type="video/mp4" />
                <source src="/video/WALKING VIDEO.mp4" type="video/mp4" />
              </video>
            ) : (
              <img
                src="/media/cinematic/badal-walking-poster.webp"
                alt="Badal Kumar Sahu Walking Frame"
                className="w-full h-full object-cover object-top"
              />
            )}
          </div>
        </div>
      </div>

      {/* 4. 4 Professional Capability Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8 text-left">
        {profileData.corePillars.map((pillar, idx) => (
          <div
            key={pillar.title}
            className="p-6 rounded-2xl border border-white/10 bg-[#080c14]/90 hover:border-emerald-500/35 transition-all flex flex-col justify-between group shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.06]">
                <span className="font-mono text-xs text-emerald-400 font-bold tracking-widest">
                  PILLAR 0{idx + 1}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-emerald-400/60 group-hover:text-emerald-400 transition-colors" />
              </div>
              <h5 className="font-display text-lg font-bold text-white mb-1 tracking-tight">
                {pillar.title}
              </h5>
              <div className="text-xs font-mono text-amber-300 font-semibold mb-3">
                {pillar.subtitle}
              </div>
              <p className="text-xs sm:text-sm text-slate-400 font-mono leading-relaxed">
                {pillar.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* 5. Navigation CTAs */}
      <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3.5">
        <button
          onClick={() => onNavigateToSection('internships')}
          className="px-5 py-2.5 rounded-lg border border-white/15 bg-white/[0.03] hover:border-emerald-400/50 hover:bg-emerald-500/10 text-xs font-mono font-semibold text-slate-200 hover:text-emerald-300 flex items-center gap-2 transition-all duration-200 cursor-pointer"
        >
          <span>INTERNSHIP WORLD</span>
          <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
        </button>

        <button
          onClick={() => onNavigateToSection('experience')}
          className="px-5 py-2.5 rounded-lg border border-white/15 bg-white/[0.03] hover:border-amber-400/50 hover:bg-amber-500/10 text-xs font-mono font-semibold text-slate-200 hover:text-amber-300 flex items-center gap-2 transition-all duration-200 cursor-pointer"
        >
          <span>EXPERIENCE WORLD</span>
          <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
        </button>

        <button
          onClick={() => onNavigateToSection('projects')}
          className="px-5 py-2.5 rounded-lg border border-white/15 bg-white/[0.03] hover:border-lime-400/50 hover:bg-lime-500/10 text-xs font-mono font-semibold text-slate-200 hover:text-lime-300 flex items-center gap-2 transition-all duration-200 cursor-pointer"
        >
          <span>PROJECT UNIVERSE</span>
          <ChevronRight className="w-3.5 h-3.5 text-lime-400" />
        </button>
      </div>
    </div>
  );
}
export default ProfileView;
