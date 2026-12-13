"use client";
import React, { useRef, useState } from "react";
import Image from "next/image";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { submitEnquiry } from "@/utils/services/services";

export default function ContactUs() {
  const formRef = useRef(null);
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
    <section className="py-10 sm:py-14">
      <Container>
        <div className="mb-8 border-b border-rule pb-5">
          <Badge tone="brand-soft" className="mb-3">
            Editorial Desk
          </Badge>
          <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            संपर्क साधा (Contact Us)
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Editorial Info */}
          <div className="space-y-6 lg:col-span-5">
            <p className="text-base leading-relaxed text-ink-secondary sm:text-lg">
              तुमच्याकडे एखादी महत्त्वाची बातमी असल्यास ती आमच्याकडे पाठवा किंवा
              तुम्हाला लोकज्योतच्या टीममध्ये पत्रकार, लेखक किंवा बातमीदार म्हणून सहभागी
              व्हायचं असल्यास तुमचा अनुभव, माहिती आणि उद्देश खालील फॉर्ममधील{" "}
              <strong className="text-ink">&ldquo;Message&rdquo;</strong> विभागात
              लिहा — आमचा प्रतिनिधी लवकरच तुमच्याशी संपर्क साधेल.
            </p>

            <div className="overflow-hidden rounded-xl border border-rule bg-paper-card p-4 shadow-editorial">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/contact-us/maharashtra-map.png"
                  alt="Maharashtra coverage map"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-contain"
                />
              </div>
              <p className="mt-3 text-center text-xs font-medium text-ink-muted">
                Serving Jalna District &amp; Maharashtra
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="space-y-5 rounded-xl border border-rule bg-paper-card p-6 shadow-editorial sm:p-8"
            >
              {status.success && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">Message sent successfully!</p>
                    <p className="mt-0.5 text-xs text-emerald-700">
                      Thank you for reaching out. Our editorial team will review your
                      submission shortly.
                    </p>
                  </div>
                </div>
              )}

              {status.error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  <p>{status.error}</p>
                </div>
              )}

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
                  className="h-11 w-full rounded-lg border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15"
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
                    className="h-11 w-full rounded-lg border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15"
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
                    className="h-11 w-full rounded-lg border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15"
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
                  placeholder="News tip, inquiry, or writer application"
                  className="h-11 w-full rounded-lg border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15"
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
                  className="w-full rounded-lg border border-rule bg-paper p-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                loading={status.pending}
                className="w-full sm:w-auto"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {status.pending ? "Sending..." : "Submit Message"}
              </Button>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}
