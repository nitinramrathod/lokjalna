"use client";
import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";

function extractStructuredSegments(headline, summary, htmlBody) {
  const segments = [];
  const cleanText = (str = "") =>
    str
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, " ")
      .trim();

  const splitIntoChunks = (text) => {
    const cleaned = cleanText(text);
    if (!cleaned) return [];
    // Split on sentence boundaries (English . ! ? and Devanagari danda ।)
    const rawParts = cleaned.split(/(?<=[.!?।])\s+/);
    const chunks = [];
    let current = "";

    for (const part of rawParts) {
      if ((current + " " + part).trim().length > 200) {
        if (current.trim()) chunks.push(current.trim());
        current = part;
      } else {
        current = current ? `${current} ${part}` : part;
      }
    }
    if (current.trim()) chunks.push(current.trim());
    return chunks;
  };

  if (headline?.trim()) {
    segments.push({
      label: "Reading headline",
      text: cleanText(headline),
      rate: 0.9,
      pitch: 1.02,
      pauseMs: 650,
    });
  }

  if (summary?.trim()) {
    for (const chunk of splitIntoChunks(summary)) {
      segments.push({
        label: "Reading summary",
        text: chunk,
        rate: 0.95,
        pitch: 1.0,
        pauseMs: 450,
      });
    }
    if (segments.length > 0) {
      segments[segments.length - 1].pauseMs = 700;
    }
  }

  if (htmlBody?.trim() && typeof window !== "undefined") {
    const doc = new DOMParser().parseFromString(htmlBody, "text/html");
    const blocks = doc.body.querySelectorAll("p, h1, h2, h3, h4, li, blockquote");
    const blockTexts =
      blocks.length > 0
        ? Array.from(blocks).map((el) => el.textContent || "")
        : [doc.body.textContent || ""];

    for (const block of blockTexts) {
      const chunks = splitIntoChunks(block);
      chunks.forEach((chunk, idx) => {
        segments.push({
          label: "Reading article",
          text: chunk,
          rate: 0.96,
          pitch: 1.0,
          pauseMs: idx === chunks.length - 1 ? 520 : 260,
        });
      });
    }
  }

  return segments;
}

function detectIsMarathi(text = "") {
  return /[\u0900-\u097F]/.test(text);
}

function pickBestVoice(voices, isMarathi) {
  if (!voices || voices.length === 0) return null;
  if (isMarathi) {
    return (
      voices.find((v) => v.lang.toLowerCase() === "mr-in") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("mr")) ||
      voices.find((v) => v.lang.toLowerCase() === "hi-in") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === "en-in") ||
    voices.find((v) => v.lang.toLowerCase() === "en-gb") ||
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
    null
  );
}

export default function ReadAloudButton({
  headline = "",
  summary = "",
  htmlBody = "",
}) {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | playing | paused
  const [sectionLabel, setSectionLabel] = useState("");
  const queueRef = useRef([]);
  const indexRef = useRef(0);
  const timerRef = useRef(null);
  const activeRunRef = useRef(0);

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    return () => {
      activeRunRef.current += 1;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopReading = () => {
    activeRunRef.current += 1;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
    setSectionLabel("");
    indexRef.current = 0;
  };

  const speakNext = (runId, isMarathi, voice) => {
    if (runId !== activeRunRef.current) return;
    const segments = queueRef.current;
    const idx = indexRef.current;

    if (idx >= segments.length) {
      setStatus("idle");
      setSectionLabel("");
      indexRef.current = 0;
      return;
    }

    const seg = segments[idx];
    setSectionLabel(seg.label);

    const utterance = new SpeechSynthesisUtterance(seg.text);
    utterance.lang = isMarathi ? "mr-IN" : "en-IN";
    if (voice) utterance.voice = voice;
    utterance.rate = seg.rate;
    utterance.pitch = seg.pitch;

    utterance.onend = () => {
      if (runId !== activeRunRef.current) return;
      indexRef.current += 1;
      timerRef.current = setTimeout(() => {
        speakNext(runId, isMarathi, voice);
      }, seg.pauseMs);
    };

    utterance.onerror = () => {
      if (runId !== activeRunRef.current) return;
      stopReading();
    };

    window.speechSynthesis.speak(utterance);
  };

  const startReading = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    if (timerRef.current) clearTimeout(timerRef.current);

    const segments = extractStructuredSegments(headline, summary, htmlBody);
    if (segments.length === 0) return;

    const combinedSample = `${headline} ${summary} ${segments
      .slice(0, 3)
      .map((s) => s.text)
      .join(" ")}`;
    const isMarathi = detectIsMarathi(combinedSample);
    const voices = window.speechSynthesis.getVoices();
    const voice = pickBestVoice(voices, isMarathi);

    queueRef.current = segments;
    indexRef.current = 0;
    activeRunRef.current += 1;
    const runId = activeRunRef.current;

    setStatus("playing");
    speakNext(runId, isMarathi, voice);
  };

  const togglePause = () => {
    if (!supported) return;
    if (status === "playing") {
      window.speechSynthesis.pause();
      setStatus("paused");
    } else if (status === "paused") {
      window.speechSynthesis.resume();
      setStatus("playing");
    }
  };

  if (!supported) return null;

  if (status === "idle") {
    return (
      <button
        type="button"
        onClick={startReading}
        aria-label="Listen to this article"
        className="inline-flex items-center gap-1.5 rounded-full border border-brand bg-brand px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-brand-hover hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
      >
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Listen / Read</span>
      </button>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
      <Volume2 className="h-3.5 w-3.5 animate-pulse shrink-0" aria-hidden="true" />
      <span className="max-w-[130px] truncate">{sectionLabel || "Reading..."}</span>
      <button
        type="button"
        onClick={togglePause}
        aria-label={status === "playing" ? "Pause reading" : "Resume reading"}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white transition-colors hover:bg-brand-hover"
      >
        {status === "playing" ? (
          <Pause className="h-3 w-3" />
        ) : (
          <Play className="h-3 w-3" />
        )}
      </button>
      <button
        type="button"
        onClick={stopReading}
        aria-label="Stop reading"
        className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-brand/30 bg-paper-card text-brand transition-colors hover:bg-brand hover:text-white"
      >
        <Square className="h-3 w-3" />
      </button>
    </div>
  );
}
