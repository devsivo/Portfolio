import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TextEngine from 'spring-text-engine';
import {
  Mail,
  Phone,
  MessageCircle,
  Linkedin,
  Github,
  ArrowUpRight,
  Send,
  Copy,
  Check,
  Download,
  FileText,
  User,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import GlitchHeading from './GlitchHeading';
import RisingLines from './RisingLines';
import { sendContactMessage, getMailtoFallbackUrl } from '../services/smtpService';
import { dynaura } from 'dynaura';

export interface ContactProps {
  onShowToast?: (msg: string) => void;
  theme?: 'dark' | 'light';
}

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export const Contact: React.FC<ContactProps> = ({ onShowToast, theme = 'dark' }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [isSlowSending, setIsSlowSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [sendProvider, setSendProvider] = useState<string | null>(null);
  const [activationNeeded, setActivationNeeded] = useState<boolean>(false);

  const formRef = React.useRef<HTMLFormElement>(null);

  const handleCopy = (text: string, label: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      dynaura.success({
        title: `${label} Copied`,
        description: text,
      });
      setTimeout(() => setCopiedKey(null), 2000);
    }).catch(() => {
      dynaura.info({
        title: label,
        description: text,
      });
    });
  };

  const handleCvDownload = () => {
    dynaura.success({
      title: 'CV Downloaded',
      description: 'Sivodayan_Sujeevakumar_CV.pdf saved to your device.',
    });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();
    const subject = formData.subject.trim();

    if (!name || name.length < 2) {
      setFormError('Please enter your name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!message || message.length < 8) {
      setFormError('Please enter a message (at least 8 characters).');
      return;
    }

    setFormStatus('submitting');
    setFormError(null);
    setIsSlowSending(false);
    const slowTimer = setTimeout(() => setIsSlowSending(true), 3000);

    try {
      const result = await sendContactMessage({
        name,
        email,
        subject,
        message,
      });

      setSendProvider(result.provider);
      setActivationNeeded(Boolean(result.activationNeeded));
      setFormStatus('success');

      if (result.activationNeeded) {
        dynaura.warning({
          title: 'Activation Required',
          description: 'A 1-click verification link was sent to your inbox or Spam.',
        });
      } else {
        dynaura.success({
          title: 'Message Sent!',
          description: 'Your message has been delivered directly to my inbox.',
        });
      }
    } catch (err: any) {
      setFormStatus('idle');
      const errorMsg = err?.message || 'Failed to dispatch message via SMTP API.';
      setFormError(errorMsg);
      dynaura.error({
        title: 'Send Failed',
        description: errorMsg,
      });
    } finally {
      clearTimeout(slowTimer);
      setIsSlowSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (formRef.current) {
        formRef.current.requestSubmit();
      }
    }
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', subject: '', message: '' });
    setFormStatus('idle');
    setFormError(null);
    setSendProvider(null);
    setActivationNeeded(false);
  };

  return (
    <section
      className="section relative w-full min-h-screen lg:min-h-[calc(100vh-3.75rem)] flex flex-col justify-between pt-4 sm:pt-6 pb-2 sm:pb-3 px-4 sm:px-6 lg:px-8"
      id="contact"
      style={{
        minHeight: 'calc(100vh - 3.75rem)',
        justifyContent: 'space-between',
      }}
    >
      {/* Ambient Visual Atmosphere */}
      <div
        className={`absolute inset-x-0 sm:-inset-x-16 -bottom-16 top-0 pointer-events-none z-0 ${theme === 'light' ? 'opacity-85' : 'opacity-40'
          } overflow-hidden`}
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 100%)',
        }}
      >
        <RisingLines
          colors={theme === 'light' ? ['#f59e0b', '#e11d48'] : ['#e5a93c', '#ff087b']}
          color={theme === 'light' ? '#e11d48' : '#ff087b'}
          horizonColor={theme === 'light' ? '#d97706' : '#f3ba63'}
          haloColor={theme === 'light' ? '#f59e0b' : '#e5a93c'}
          horizonHeight={-0.45}
          speed={0.6}
          density={theme === 'light' ? 1.3 : 1.1}
          lineWidth={theme === 'light' ? 1.6 : 1.2}
          lineLength={theme === 'light' ? 1.3 : 1.1}
          interactive={true}
          horizonGlow={theme === 'light' ? 0.6 : 1.2}
          particles={1}
          brightness={theme === 'light' ? 1.2 : 1.0}
          className="w-full h-full pointer-events-auto"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-5xl lg:max-w-6xl mx-auto flex flex-col justify-start my-auto"
      >
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-4 sm:mb-5 lg:mb-5">
          <div>
            <GlitchHeading className="whitespace-nowrap">
              <TextEngine
                tag="h2"
                mode="once"
                letterOut={{ opacity: 0, scale: 0 }}
                letterIn={{ opacity: 1, scale: 1 }}
                letterConfig={{ tension: 426, friction: 17 }}
                letterStagger={27}
                style={{ whiteSpace: 'nowrap' }}
                wrapWordClassName="whitespace-nowrap"
                className="section-heading !mb-0 !border-none !pb-0 text-xl min-[360px]:text-2xl sm:text-3xl font-normal tracking-wide text-white light:text-slate-900 drop-shadow-sm light:drop-shadow-none whitespace-nowrap font-carter"
              >
                Get in Touch
              </TextEngine>
            </GlitchHeading>
            <p className="text-xs sm:text-sm text-slate-400 light:text-slate-600 mt-1 max-w-xl font-normal leading-relaxed">
              Have an idea, project collaboration, or engineering role? Reach out directly below.
            </p>
          </div>


        </div>

        {/* Apple Visual Effect Material Cards Grid (NSVisualEffectView / SwiftUI Material) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* Left Column: Visual Effect Material Container (NSVisualEffectView.Material.contentBackground / .popover) */}
          <div className="lg:col-span-5 p-5 sm:p-6 rounded-[28px] relative overflow-hidden backdrop-blur-2xl backdrop-saturate-[190%] backdrop-contrast-[105%] bg-[#12141a]/65 bg-gradient-to-b from-white/[0.08] via-white/[0.03] to-transparent border border-white/[0.14] shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.22),inset_0_0_0_1px_rgba(255,255,255,0.05),0_20px_50px_-12px_rgba(0,0,0,0.65)] light:bg-white/75 light:bg-gradient-to-b light:from-white/90 light:via-white/75 light:to-white/60 light:border-white/80 light:shadow-[inset_0_1px_1px_0_rgba(255,255,255,1),inset_0_0_0_1px_rgba(255,255,255,0.6),0_20px_40px_-12px_rgba(15,23,42,0.12)] flex flex-col justify-between gap-3">
            {/* Vibrant Channel Control 1: Email */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                window.location.href = 'mailto:sivodayan18@gmail.com';
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  window.location.href = 'mailto:sivodayan18@gmail.com';
                }
              }}
              className="p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] active:bg-white/[0.06] light:bg-white/65 light:hover:bg-white/85 light:active:bg-white/75 border border-white/[0.09] hover:border-white/[0.18] light:border-white/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_2px_8px_rgba(0,0,0,0.18)] light:shadow-[inset_0_1px_0_0_rgba(255,255,255,1),0_2px_8px_rgba(0,0,0,0.04)] backdrop-blur-md transition-all duration-200 flex items-center justify-between cursor-pointer focus:outline-none"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-[#f0ba54] light:bg-amber-100/80 light:text-[#8d6200] border border-amber-400/30 light:border-amber-400/40 flex items-center justify-center shrink-0 shadow-inner">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-slate-400/90 light:text-slate-500 uppercase tracking-wider">
                    Direct Email
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-white/95 light:text-slate-900 truncate block mt-0.5">
                    sivodayan18@gmail.com
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                <a
                  href="mailto:sivodayan18@gmail.com"
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.12] active:bg-white/[0.18] light:bg-black/[0.03] light:hover:bg-black/[0.08] text-[#f0ba54] light:text-[#8d6200] border border-white/[0.08] light:border-black/[0.06] transition-all"
                  title="Send Direct Email"
                >
                  <Send className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('sivodayan18@gmail.com', 'Email', 'email')}
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.12] active:bg-white/[0.18] light:bg-black/[0.03] light:hover:bg-black/[0.08] text-slate-300 light:text-slate-700 border border-white/[0.08] light:border-black/[0.06] transition-all"
                  title="Copy email address"
                >
                  {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Vibrant Channel Control 2: Phone & WhatsApp */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                window.open('https://wa.me/94705891710', '_blank', 'noopener,noreferrer');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  window.open('https://wa.me/94705891710', '_blank', 'noopener,noreferrer');
                }
              }}
              className="p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] active:bg-white/[0.06] light:bg-white/65 light:hover:bg-white/85 light:active:bg-white/75 border border-white/[0.09] hover:border-white/[0.18] light:border-white/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_2px_8px_rgba(0,0,0,0.18)] light:shadow-[inset_0_1px_0_0_rgba(255,255,255,1),0_2px_8px_rgba(0,0,0,0.04)] backdrop-blur-md transition-all duration-200 flex items-center justify-between cursor-pointer focus:outline-none"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 light:bg-emerald-100/80 light:text-emerald-700 border border-emerald-400/30 light:border-emerald-400/40 flex items-center justify-center shrink-0 shadow-inner">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-slate-400/90 light:text-slate-500 uppercase tracking-wider">
                    Phone &amp; WhatsApp
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-white/95 light:text-slate-900 truncate block mt-0.5">
                    +94 70 589 1710
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                <a
                  href="https://wa.me/94705891710"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.12] active:bg-white/[0.18] light:bg-black/[0.03] light:hover:bg-black/[0.08] text-emerald-400 light:text-emerald-700 border border-white/[0.08] light:border-black/[0.06] transition-all"
                  title="Chat on WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('+94 70 589 1710', 'Phone number', 'phone')}
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.12] active:bg-white/[0.18] light:bg-black/[0.03] light:hover:bg-black/[0.08] text-slate-300 light:text-slate-700 border border-white/[0.08] light:border-black/[0.06] transition-all"
                  title="Copy phone number"
                >
                  {copiedKey === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Vibrant Accessory Chips Row: LinkedIn & GitHub */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="https://www.linkedin.com/in/sivodayan-sujeevakumar-8096943a4/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] active:bg-white/[0.06] light:bg-white/65 light:hover:bg-white/85 border border-white/[0.08] hover:border-white/[0.16] light:border-white/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_2px_6px_rgba(0,0,0,0.15)] light:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_2px_6px_rgba(0,0,0,0.03)] backdrop-blur-md flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 light:text-sky-700 flex items-center justify-center shrink-0 border border-sky-400/20">
                    <Linkedin className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-white/95 light:text-slate-900 group-hover:text-sky-400 light:group-hover:text-sky-700 transition-colors truncate">
                    LinkedIn
                  </span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-400 transition-colors shrink-0" />
              </a>

              <a
                href="https://github.com/devsivo"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] active:bg-white/[0.06] light:bg-white/65 light:hover:bg-white/85 border border-white/[0.08] hover:border-white/[0.16] light:border-white/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_2px_6px_rgba(0,0,0,0.15)] light:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_2px_6px_rgba(0,0,0,0.03)] backdrop-blur-md flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-300 light:text-slate-900 flex items-center justify-center shrink-0 border border-purple-400/20">
                    <Github className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-white/95 light:text-slate-900 group-hover:text-[#f0ba54] light:group-hover:text-[#b45309] transition-colors truncate">
                    GitHub
                  </span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors shrink-0" />
              </a>
            </div>

            {/* Vibrant Action Controls: View & Download CV */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="/assets/documents/Sivodayan_Sujeevakumar_CV.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.10] active:bg-white/[0.07] light:bg-white/65 light:hover:bg-white/85 border border-white/[0.1] hover:border-white/[0.2] light:border-white/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_2px_6px_rgba(0,0,0,0.15)] light:shadow-[inset_0_1px_0_0_rgba(255,255,255,1),0_2px_6px_rgba(0,0,0,0.03)] backdrop-blur-md flex items-center justify-center gap-2 group transition-all"
                title="View Resume in Browser (PDF)"
              >
                <FileText className="w-4 h-4 text-[#f0ba54] light:text-[#8d6200]" />
                <span className="text-xs font-semibold text-white/95 light:text-slate-900 group-hover:text-[#f0ba54] light:group-hover:text-[#b45309] transition-colors">
                  View CV
                </span>
              </a>

              <a
                href="/assets/documents/Sivodayan_Sujeevakumar_CV.pdf"
                download="Sivodayan_Sujeevakumar_CV.pdf"
                onClick={handleCvDownload}
                className="p-2.5 rounded-2xl bg-gradient-to-b from-[#f3b547] via-[#e5a93c] to-[#d4962c] hover:brightness-105 active:scale-[0.98] text-slate-950 border border-amber-300/40 shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.5),0_4px_12px_rgba(229,169,60,0.3)] flex items-center justify-center gap-2 font-bold transition-all"
                title="Download Resume (PDF)"
              >
                <Download className="w-4 h-4" />
                <span className="text-xs font-bold">
                  Download CV
                </span>
              </a>
            </div>
          </div>

          {/* Right Column: Visual Effect Material Form Container (NSVisualEffectView.Material.contentBackground / .popover) */}
          <div className="lg:col-span-7 p-5 sm:p-6 rounded-[28px] relative overflow-hidden backdrop-blur-2xl backdrop-saturate-[190%] backdrop-contrast-[105%] bg-[#12141a]/65 bg-gradient-to-b from-white/[0.08] via-white/[0.03] to-transparent border border-white/[0.14] shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.22),inset_0_0_0_1px_rgba(255,255,255,0.05),0_20px_50px_-12px_rgba(0,0,0,0.65)] light:bg-white/75 light:bg-gradient-to-b light:from-white/90 light:via-white/75 light:to-white/60 light:border-white/80 light:shadow-[inset_0_1px_1px_0_rgba(255,255,255,1),inset_0_0_0_1px_rgba(255,255,255,0.6),0_20px_40px_-12px_rgba(15,23,42,0.12)] flex flex-col justify-between">
            {/* Header / Subhead */}
            <div className="flex items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-white/[0.08] light:border-black/[0.08]">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white light:text-slate-900 tracking-tight">
                  Send a Message
                </h3>

              </div>


            </div>

            <AnimatePresence mode="wait">
              {formStatus === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className={`py-8 px-4 rounded-2xl ${activationNeeded
                      ? 'bg-amber-500/[0.08] border border-amber-500/25'
                      : 'bg-emerald-500/[0.08] border border-emerald-500/20'
                    } text-center flex flex-col items-center gap-3 my-auto`}
                >
                  <div
                    className={`w-12 h-12 rounded-full ${activationNeeded
                        ? 'bg-amber-500/20 text-[#e5a93c]'
                        : 'bg-emerald-500/20 text-emerald-400'
                      } flex items-center justify-center shadow-inner`}
                  >
                    {activationNeeded ? (
                      <Mail className="w-6 h-6" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-white light:text-slate-900 mb-1">
                      {activationNeeded
                        ? '1-Click Verification Sent to Your Inbox'
                        : 'Message Delivered Successfully!'}
                    </h4>
                    <p className="text-xs text-slate-400 light:text-slate-600 max-w-sm mx-auto leading-relaxed">
                      {activationNeeded ? (
                        <>
                          Activation Needed!
                        </>
                      ) : (
                        <>
                          You will recieve reply as soon as possible
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-1 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 light:bg-slate-200 text-white light:text-slate-900 text-xs font-semibold transition-all cursor-pointer active:scale-95"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Send Another Message</span>
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  ref={formRef}
                  onSubmit={handleFormSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3 flex flex-col justify-between"
                >
                  {/* Recessed Vibrant Text Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="relative">
                        <input
                          id="form-name"
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Your Name *"
                          required
                          className="w-full px-3.5 py-2.5 pl-9 rounded-xl bg-black/35 focus:bg-black/50 border border-white/[0.12] focus:border-[#e5a93c]/80 text-xs sm:text-sm text-white placeholder:text-white/35 shadow-[inset_0_1.5px_3px_0_rgba(0,0,0,0.45)] focus:ring-2 focus:ring-[#e5a93c]/20 light:bg-white/75 light:focus:bg-white/95 light:border-black/[0.12] light:focus:border-amber-600/70 light:text-slate-900 light:placeholder:text-slate-400 light:shadow-[inset_0_1.5px_2px_0_rgba(0,0,0,0.05)] backdrop-blur-md transition-all outline-none"
                        />
                        <User className="w-4 h-4 text-white/45 light:text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <div className="relative">
                        <input
                          id="form-email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="Your Email *"
                          required
                          className="w-full px-3.5 py-2.5 pl-9 rounded-xl bg-black/35 focus:bg-black/50 border border-white/[0.12] focus:border-[#e5a93c]/80 text-xs sm:text-sm text-white placeholder:text-white/35 shadow-[inset_0_1.5px_3px_0_rgba(0,0,0,0.45)] focus:ring-2 focus:ring-[#e5a93c]/20 light:bg-white/75 light:focus:bg-white/95 light:border-black/[0.12] light:focus:border-amber-600/70 light:text-slate-900 light:placeholder:text-slate-400 light:shadow-[inset_0_1.5px_2px_0_rgba(0,0,0,0.05)] backdrop-blur-md transition-all outline-none"
                        />
                        <Mail className="w-4 h-4 text-white/45 light:text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                

                  <div>
                    <textarea
                      id="form-message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      onKeyDown={handleKeyDown}
                      rows={3}
                      placeholder="Write your message here"
                      required
                      className="w-full p-3 rounded-xl bg-black/35 focus:bg-black/50 border border-white/[0.12] focus:border-[#e5a93c]/80 text-xs sm:text-sm text-white placeholder:text-white/35 shadow-[inset_0_1.5px_3px_0_rgba(0,0,0,0.45)] focus:ring-2 focus:ring-[#e5a93c]/20 light:bg-white/75 light:focus:bg-white/95 light:border-black/[0.12] light:focus:border-amber-600/70 light:text-slate-900 light:placeholder:text-slate-400 light:shadow-[inset_0_1.5px_2px_0_rgba(0,0,0,0.05)] backdrop-blur-md transition-all resize-none min-h-[82px] sm:min-h-[92px] outline-none"
                    />
                  </div>

                  {formError && (
                    <motion.div
                      initial={{ opacity: 0, y: -2 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 rounded-xl bg-rose-500/15 backdrop-blur-md border border-rose-500/30 text-rose-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15)]"
                    >
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                        <span>{formError}</span>
                      </div>
                      <a
                        href={getMailtoFallbackUrl(formData)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-white text-[11px] font-semibold transition-all shrink-0 underline"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Open in Mail App</span>
                      </a>
                    </motion.div>
                  )}

                  {/* Form Actions: Vibrant Action Button */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                  

                    <button
                      type="submit"
                      disabled={formStatus === 'submitting'}
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-b from-[#f3b547] via-[#e5a93c] to-[#d4962c] hover:brightness-105 active:scale-[0.98] disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-bold border border-amber-300/40 shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.5),0_4px_14px_rgba(229,169,60,0.35)] transition-all cursor-pointer focus:outline-none"
                    >
                      {formStatus === 'submitting' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{isSlowSending ? 'Routing to inbox...' : 'Sending...'}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Material 3 Bottom Footer ("cc") */}
      <footer className="relative z-10 w-full max-w-5xl lg:max-w-6xl mx-auto pt-3 pb-2 border-t border-white/[0.08] light:border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-slate-400 mt-auto">
        <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
          <span className="text-slate-400 light:text-black font-semibold">© {new Date().getFullYear()} Sivodayan Sujeevakumar</span>
          <span className="hidden sm:inline text-white/20 light:text-slate-500">-</span>
          <span className="text-white/80 light:text-[#0f172a] font-bold">Computer Science &amp; Engineering</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 light:text-black font-semibold">
          <span className="light:text-[#0f172a]">University of Moratuwa</span>
          <span className="text-[#e5a93c] light:text-[#9a3412] font-extrabold">Colombo, LK</span>
        </div>
      </footer>
    </section>
  );
};

export default Contact;
