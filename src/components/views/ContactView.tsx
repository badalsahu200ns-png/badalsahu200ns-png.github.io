import React, { useState } from 'react';
import { profileData } from '../../data/portfolioData';
import { Mail, ExternalLink, Send, CheckCircle2, MessageSquare, Sparkles, Globe, Clock, ShieldCheck, FileText, AlertCircle } from 'lucide-react';
import { GithubIcon } from '../icons/GithubIcon';
import { LinkedinIcon } from '../icons/LinkedinIcon';
import { WorldDestinationStage3D } from '../3d/WorldDestinationStage3D';

interface ContactViewProps {
  onResumeClick?: () => void;
}

export function ContactView({ onResumeClick }: ContactViewProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'High-Impact AI / Analytics Opportunity',
    message: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const cleanMessage = formData.message.trim();

    if (cleanName.length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please provide a valid email address.');
      return;
    }
    if (cleanMessage.length < 10) {
      setFormError('Please include a brief message (at least 10 characters).');
      return;
    }

    setFormError(null);
    const subject = encodeURIComponent(`[BADAL'S WORLD 2.0] ${formData.topic} - ${cleanName}`);
    const body = encodeURIComponent(
      `Hello Badal,\n\nName: ${cleanName}\nEmail: ${cleanEmail}\nTopic: ${formData.topic}\n\nMessage:\n${cleanMessage}`
    );

    window.location.href = `mailto:${profileData.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <div className="relative min-h-screen pt-24 pb-24 px-4 sm:px-8 max-w-7xl mx-auto z-10">
      {/* Header HUD */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="inline-flex items-center gap-2 text-emerald-400 font-mono text-xs tracking-widest uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            09 // CONTACT WORLD &bull; DIRECT COLLABORATION
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-white tracking-tight">
            LET&apos;S BUILD{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-300">
              SOMETHING MEANINGFUL.
            </span>
          </h2>
        </div>
        <div className="mt-4 sm:mt-0 font-mono text-xs text-slate-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>BADAL KUMAR SAHU // INDIA</span>
        </div>
      </div>

      {/* 3D Interactive Contact Beacon Stage */}
      <WorldDestinationStage3D
        kind="contact"
        title="BADAL KUMAR SAHU — DIRECT COMMUNICATION"
        subtitle="Connect via email, LinkedIn, GitHub, download resume, or initiate a structured inquiry below."
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Communication Endpoints & Professional Portrait */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#080c14]/95 backdrop-blur-md flex flex-col justify-between shadow-2xl">
          <div>
            {/* Professional Portrait Identity Card */}
            <div className="mb-6 p-4 rounded-2xl border border-emerald-500/25 bg-white/[0.02] flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden border border-emerald-500/40 shrink-0 bg-black">
                <img
                  src={profileData.contactImage || '/media/contact/cinematic-identity.png'}
                  alt="Badal Kumar Sahu"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-wider font-bold">
                  {profileData.identityCode} // CONTACT
                </span>
                <span className="font-display text-lg font-extrabold text-white">
                  {profileData.name}
                </span>
                <span className="font-mono text-[11px] text-slate-300">
                  Business, Data, AI &amp; Software
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {/* Primary Email */}
              <a
                href={`mailto:${profileData.email}`}
                className="p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-emerald-500/40 hover:bg-emerald-500/[0.04] transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-lg border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                    <Mail className="w-5 h-5" />
                  </span>
                  <div className="flex flex-col text-left min-w-0">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      PRIMARY EMAIL
                    </span>
                    <span className="text-xs sm:text-sm font-mono font-semibold text-slate-200 group-hover:text-emerald-300 transition-colors truncate">
                      {profileData.email}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors shrink-0" />
              </a>

              {/* LinkedIn */}
              <a
                href={profileData.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-cyan-500/40 hover:bg-cyan-500/[0.04] transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-lg border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
                    <LinkedinIcon className="w-5 h-5" />
                  </span>
                  <div className="flex flex-col text-left min-w-0">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      LINKEDIN
                    </span>
                    <span className="text-xs sm:text-sm font-mono font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors truncate">
                      linkedin.com/in/badalsahu200ns
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors shrink-0" />
              </a>

              {/* GitHub */}
              <a
                href={profileData.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-amber-500/40 hover:bg-amber-500/[0.04] transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-lg border border-amber-500/30 bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                    <GithubIcon className="w-5 h-5" />
                  </span>
                  <div className="flex flex-col text-left min-w-0">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      GITHUB
                    </span>
                    <span className="text-xs sm:text-sm font-mono font-semibold text-slate-200 group-hover:text-amber-300 transition-colors truncate">
                      github.com/badalsahu200ns-png
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors shrink-0" />
              </a>

              {/* Resume Download Action */}
              {onResumeClick ? (
                <button
                  type="button"
                  onClick={onResumeClick}
                  className="w-full p-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-lg border border-emerald-500/40 bg-emerald-500/20 flex items-center justify-center text-emerald-300">
                      <FileText className="w-5 h-5" />
                    </span>
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] font-mono text-emerald-300 uppercase tracking-wider">
                        RESUME &amp; ATS CV
                      </span>
                      <span className="text-xs sm:text-sm font-mono font-bold text-white">
                        VIEW / DOWNLOAD RESUME
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-emerald-400" />
                </button>
              ) : (
                <a
                  href="/resume/Badal_Kumar_Sahu_ATS_Resume.pdf"
                  download="Badal_Kumar_Sahu_ATS_Resume.pdf"
                  className="w-full p-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-lg border border-emerald-500/40 bg-emerald-500/20 flex items-center justify-center text-emerald-300">
                      <FileText className="w-5 h-5" />
                    </span>
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] font-mono text-emerald-300 uppercase tracking-wider">
                        RESUME PDF
                      </span>
                      <span className="text-xs sm:text-sm font-mono font-bold text-white">
                        DOWNLOAD ATS RESUME
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-emerald-400" />
                </a>
              )}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/[0.08] space-y-2 font-mono text-xs text-slate-400">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-emerald-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                STATUS: {profileData.availability}
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                {profileData.timezone}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-300 pt-1">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <span>{profileData.workMode}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Validated Transmission Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#080c14]/95 backdrop-blur-md relative flex flex-col justify-between shadow-2xl">
          <div>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>INITIATE DIRECT TRANSMISSION</span>
              </div>
              <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                VALIDATED MAILTO DISPATCH
              </span>
            </div>

            {submitted ? (
              <div className="p-8 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] text-center my-8">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                <h4 className="text-xl font-display font-bold text-white mb-2">
                  Transmission Dispatched!
                </h4>
                <p className="text-sm font-mono text-slate-300 max-w-md mx-auto mb-6">
                  Your mail client has been opened with your structured message for {profileData.email}.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2 rounded-lg border border-emerald-500/40 text-emerald-300 font-mono text-xs hover:bg-emerald-500/10 transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {formError && (
                  <div className="flex items-center gap-2 p-3 rounded-xl border border-amber-500/40 bg-amber-950/40 text-amber-300 font-mono text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block font-mono text-xs text-slate-400 mb-2">
                      YOUR NAME *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Alex Morgan"
                      className="w-full px-4 py-2.5 rounded-lg border border-white/10 bg-white/[0.03] text-white font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block font-mono text-xs text-slate-400 mb-2">
                      EMAIL ADDRESS *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="alex@enterprise.com"
                      className="w-full px-4 py-2.5 rounded-lg border border-white/10 bg-white/[0.03] text-white font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block font-mono text-xs text-slate-400 mb-2">
                    COLLABORATION TOPIC
                  </label>
                  <select
                    id="contact-topic"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-white/10 bg-[#0c101c] text-slate-200 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                  >
                    <option value="High-Impact AI / Analytics Opportunity">High-Impact AI / Analytics Opportunity</option>
                    <option value="Generative AI & Agentic Systems Consultation">Generative AI &amp; Agentic Systems Consultation</option>
                    <option value="BigQuery & Cloud Data Architecture">BigQuery &amp; Cloud Data Architecture</option>
                    <option value="Product Analytics & Strategic Architecture">Product Analytics &amp; Strategic Architecture</option>
                    <option value="General Professional Inquiry">General Professional Inquiry</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-mono text-xs text-slate-400 mb-2">
                    MESSAGE CONTENT *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your initiative, dataset challenge, role requirements, or collaboration idea..."
                    className="w-full px-4 py-2.5 rounded-lg border border-white/10 bg-white/[0.03] text-white font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-lime-400 to-emerald-400 text-slate-950 font-mono font-bold text-xs tracking-wider uppercase transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>TRANSMIT DISPATCH VIA MAIL</span>
                  <Sparkles className="w-4 h-4 ml-1" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default ContactView;
