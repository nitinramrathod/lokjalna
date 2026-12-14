"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  Megaphone,
  PenTool,
  Send,
} from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { submitEnquiry } from "@/utils/services/services";

const QUICK_TOPICS = [
  { label: "Breaking News Tip", value: "Breaking News Tip: " },
  { label: "Join as Writer / Reporter", value: "Writer / Reporter Application: " },
  { label: "Advertising & Sponsorship", value: "Advertising Inquiry: " },
  { label: "Correction / Feedback", value: "Editorial Feedback: " },
];

const DESK_CARDS = [
  {
    icon: Megaphone,
    title: "Send a News Tip",
    desc: "Share verified local updates, civic issues, or community events from your district.",
  },
  {
    icon: PenTool,
    title: "Write for Lokjyot",
    desc: "Passionate about journalism? Include your experience and beat in your message.",
  },
  {
    icon: Mail,
    title: "Editorial Support",
    desc: "Questions, corrections, or partnership inquiries answered by our newsroom desk.",
  },
];

export default function ContactUs() {
  const formRef = useRef(null);
  const [titleValue, setTitleValue] = useState("");
  const [status, setStatus] = useState({
    pending: false,
    success: false,
    error: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ pending: true, success: false, error: "" });
    const data = new FormData(formRef.current);

    try {
      await submitEnquiry(data);
      formRef.current?.reset();
      setTitleValue("");
      setStatus({ pending: false, success: true, error: "" });
      setTimeout(() => {
        setStatus((prev) => ({ ...prev, success: false }));
      }, 6000);
    } catch (err) {
      console.error("Enquiry submission error:", err);
      setStatus({
        pending: false,
        success: false,
        error: "Something went wrong while sending your message. Please try again.",
      });
    }
  };

  return (
    <section className="py-10 sm:py-16">
      <Container>
        {/* Animated Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mb-10 border-b border-rule pb-6"
        >
          <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl lg:text-5xl">
            संपर्क साधा <span className="text-brand font-normal italic">(Contact Us)</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-ink-secondary leading-relaxed">
            तुमच्याकडे एखादी महत्त्वाची बातमी असल्यास ती आमच्याकडे पाठवा किंवा
            लोकज्योतच्या टीममध्ये पत्रकार, लेखक किंवा बातमीदार म्हणून सहभागी व्हा.
          </p>
        </motion.div>

        {/* Quick Desk Cards */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10"
        >
          {DESK_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                className="rounded-2xl border border-rule bg-paper-card p-5 shadow-editorial transition-shadow hover:shadow-editorial-md hover:border-brand/30"
              >
                <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-lg font-bold text-ink">{card.title}</h2>
                <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                  {card.desc}
                </p>
              </motion.div>
            );
          })}
        </motion.div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Info & Animated Map */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="space-y-6 lg:col-span-5"
          >
            <div className="rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial">
              <p className="text-sm sm:text-base leading-relaxed text-ink-secondary">
                तुम्हाला लोकज्योतच्या टीममध्ये पत्रकार, लेखक किंवा बातमीदार म्हणून सहभागी
                व्हायचं असल्यास तुमचा अनुभव, माहिती आणि उद्देश फॉर्ममधील{" "}
                <strong className="text-ink">&ldquo;Message&rdquo;</strong> विभागात
                लिहा — आमचा प्रतिनिधी लवकरच तुमच्याशी संपर्क साधेल.
              </p>
            </div>

            <motion.div
              whileHover={{ scale: 1.015 }}
              transition={{ type: "spring", stiffness: 250, damping: 20 }}
              className="overflow-hidden rounded-2xl border border-rule bg-paper-card p-5 shadow-editorial"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
                  <MapPin className="w-3.5 h-3.5" /> Regional Network
                </span>
                <span className="text-[11px] text-ink-muted">Jalna &amp; Maharashtra</span>
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-paper-subtle">
                <Image
                  src="/images/contact-us/maharashtra-map.png"
                  alt="Maharashtra coverage map"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-contain p-2 transition-transform duration-500 hover:scale-105"
                />
              </div>
              <p className="mt-3 text-center text-xs font-medium text-ink-muted">
                Serving Jalna District &amp; All of Maharashtra
              </p>
            </motion.div>
          </motion.div>

          {/* Right Column: Animated Form */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="lg:col-span-7"
          >
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="space-y-5 rounded-2xl border border-rule bg-paper-card p-6 shadow-[0_16px_40px_rgba(0,0,0,0.06)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.45)] sm:p-8"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted block mb-2">
                  Quick Select Topic
                </span>
                <div className="flex flex-wrap gap-2">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic.label}
                      type="button"
                      onClick={() => setTitleValue(topic.value)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium border border-rule bg-paper hover:border-brand hover:text-brand transition-colors"
                    >
                      + {topic.label}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {status.success && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 p-4 text-sm text-emerald-800 dark:text-emerald-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-semibold">Message sent successfully!</p>
                      <p className="mt-0.5 text-xs opacity-90">
                        Thank you for reaching out. Our editorial team will review your
                        submission shortly.
                      </p>
                    </div>
                  </motion.div>
                )}

                {status.error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-800 p-4 text-sm text-red-800 dark:text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <p>{status.error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Name <span className="text-brand">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  className="h-11 w-full rounded-xl border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-mobile"
                    className="mb-1.5 block text-sm font-semibold text-ink"
                  >
                    Mobile <span className="text-brand">*</span>
                  </label>
                  <input
                    id="contact-mobile"
                    name="mobile"
                    type="tel"
                    required
                    placeholder="Enter mobile number"
                    className="h-11 w-full rounded-xl border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-semibold text-ink"
                  >
                    Email <span className="text-brand">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    placeholder="Enter email address"
                    className="h-11 w-full rounded-xl border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-title"
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Subject / Title <span className="text-brand">*</span>
                </label>
                <input
                  id="contact-title"
                  name="title"
                  type="text"
                  required
                  value={titleValue}
                  onChange={(e) => setTitleValue(e.target.value)}
                  placeholder="News tip, inquiry, or writer application"
                  className="h-11 w-full rounded-xl border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Message <span className="text-brand">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  placeholder="Write your message or story details here..."
                  className="w-full rounded-xl border border-rule bg-paper p-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all"
                />
              </div>

              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="inline-block w-full sm:w-auto">
                <Button
                  type="submit"
                  size="lg"
                  loading={status.pending}
                  className="w-full sm:w-auto shadow-[0_8px_20px_rgba(185,28,28,0.25)]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {status.pending ? "Sending..." : "Submit Message"}
                </Button>
              </motion.div>
            </form>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
