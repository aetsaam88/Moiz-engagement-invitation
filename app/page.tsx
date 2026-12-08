"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

/* ============ EDIT THIS PART ============ */
const CONFIG = {
  eventName: "Engagement Ceremony",
  first: "Moiz",
  second: "Malaika",
  host: "Moiz & Family",
  dateShort: "13 · 12 · 2026",
  dayName: "Sunday",
  dateLong: "Sunday, December 13, 2026",
  eventISO: "2026-12-13T13:00:00", // countdown target (1 PM)
  venue: "Sagri",
  address: "", // optional full address
  mapUrl: "https://goo.gl/maps/visz7p9r7aqhuQf2A?g_st=awb",
  phoneDisplay: "0323 5913806",
  phoneIntl: "923235913806", // WhatsApp format, no + or 0
  adminPin: "", // e.g. "1234" to protect the ?create page
  autoOpenMs: 1800, // envelope opens by itself after this

  /* ----- AUTO SCROLL ----- */
  autoScroll: true, // false = auto scroll off
  autoScrollSpeed: 40, // pixels per second (30 slow, 60 fast)
  autoScrollDelayMs: 3000, // wait on hero before auto scroll starts
  autoResumeMs: 6000, // resume after user touch/scroll (0 = never resume)

  events: [
    { time: "1 PM", title: "Guest Arrival", sub: "Welcome" },
    { time: "1:30 PM", title: "Engagement Ceremony", sub: "Exchange of rings" },
    { time: "3:30 PM", title: "Lunch", sub: "A feast for all" },
  ],
};
/* ======================================== */

interface Countdown {
  days: string;
  hours: string;
  mins: string;
  secs: string;
}

interface Sparkle {
  id: number;
  left: string;
  top: string;
  delay: string;
}

export default function EngagementInvitationPage() {
  const appRef = useRef<HTMLDivElement>(null);
  const inviteRef = useRef<HTMLElement>(null);

  const [opened, setOpened] = useState(false);
  const [gone, setGone] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [showAutoBtn, setShowAutoBtn] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);

  const [guestName, setGuestName] = useState("");
  const [guestDesc, setGuestDesc] = useState("");
  const [rsvpHref, setRsvpHref] = useState(
    () =>
      `https://wa.me/${CONFIG.phoneIntl}?text=${encodeURIComponent(
        "Assalam o Alaikum, I will attend the Engagement Ceremony."
      )}`
  );

  const [makerOpen, setMakerOpen] = useState(false);
  const [mName, setMName] = useState("");
  const [mDesc, setMDesc] = useState("");
  const [mLink, setMLink] = useState("Link yahan ban jayega…");
  const [mWaHref, setMWaHref] = useState("#");
  const [copied, setCopied] = useState(false);

  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const [countdown, setCountdown] = useState<Countdown>({
    days: "00",
    hours: "00",
    mins: "00",
    secs: "00",
  });

  // Auto-scroll internal state refs
  const autoState = useRef({
    on: false,
    raf: 0,
    pos: 0,
    last: 0,
    resumeT: 0 as ReturnType<typeof setTimeout> | 0,
    userPaused: false,
  });

  const openedRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const registerTimer = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const setAutoBtnLabel = useCallback((running: boolean) => {
    setIsAutoScrolling(running);
  }, []);

  const stopAuto = useCallback(() => {
    const st = autoState.current;
    st.on = false;
    if (st.raf) cancelAnimationFrame(st.raf);
    if (inviteRef.current) {
      inviteRef.current.style.scrollBehavior = "";
    }
    setAutoBtnLabel(false);
  }, [setAutoBtnLabel]);

  const startAuto = useCallback(() => {
    const st = autoState.current;
    if (st.on || !inviteRef.current) return;
    const inv = inviteRef.current;
    const max = inv.scrollHeight - inv.clientHeight;
    if (inv.scrollTop >= max - 1) inv.scrollTop = 0;

    st.on = true;
    st.last = 0;
    inv.style.scrollBehavior = "auto";
    st.pos = inv.scrollTop;
    setAutoBtnLabel(true);

    const step = (t: number) => {
      if (!st.on || !inviteRef.current) return;
      const el = inviteRef.current;
      if (!st.last) st.last = t;
      const dt = Math.min((t - st.last) / 1000, 0.1);
      st.last = t;
      st.pos += CONFIG.autoScrollSpeed * dt;
      el.scrollTop = st.pos;
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (st.pos >= maxScroll - 1) {
        stopAuto();
        st.userPaused = true;
        return;
      }
      st.raf = requestAnimationFrame(step);
    };

    st.raf = requestAnimationFrame(step);
  }, [setAutoBtnLabel, stopAuto]);

  const spawnPetals = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const container = appRef.current;
    if (!container) return;

    for (let i = 0; i < 20; i++) {
      const p = document.createElement("i");
      p.className = "petal";
      if (Math.random() < 0.4) {
        p.style.background = "linear-gradient(135deg,#f3e3b8,#D6B77A)";
      }
      p.style.left = `${Math.random() * 100}%`;
      p.style.setProperty("--dx", `${Math.random() * 120 - 60}px`);
      p.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
      const dur = 5 + Math.random() * 5;
      const delay = Math.random() * 3;
      p.style.animationDuration = `${dur}s`;
      p.style.animationDelay = `${delay}s`;
      p.style.scale = `${0.6 + Math.random() * 0.8}`;
      container.appendChild(p);

      const removeId = setTimeout(() => {
        p.remove();
      }, 13000);
      timersRef.current.push(removeId);
    }
  }, []);

  const observeReveals = useCallback(() => {
    const inv = inviteRef.current;
    if (!inv) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { root: inv, threshold: 0.15 }
    );
    inv.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const initAutoScroll = useCallback(() => {
    if (!CONFIG.autoScroll) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const inv = inviteRef.current;
    if (!inv) return;

    setShowAutoBtn(true);
    setAutoBtnLabel(false);

    const onUser = () => {
      const st = autoState.current;
      const wasOn = st.on;
      if (wasOn) stopAuto();
      if (st.resumeT) clearTimeout(st.resumeT);
      if (!st.userPaused && CONFIG.autoResumeMs > 0) {
        st.resumeT = setTimeout(() => {
          startAuto();
        }, CONFIG.autoResumeMs);
      }
    };

    const events: (keyof HTMLElementEventMap)[] = [
      "wheel",
      "touchstart",
      "mousedown",
      "keydown",
    ];
    events.forEach((ev) =>
      inv.addEventListener(ev, onUser, { passive: true })
    );
    window.addEventListener("keydown", onUser);

    const st = autoState.current;
    if (st.resumeT) clearTimeout(st.resumeT);
    st.resumeT = setTimeout(() => {
      startAuto();
    }, CONFIG.autoScrollDelayMs);

    return () => {
      events.forEach((ev) => inv.removeEventListener(ev, onUser));
      window.removeEventListener("keydown", onUser);
      if (st.resumeT) clearTimeout(st.resumeT);
      stopAuto();
    };
  }, [setAutoBtnLabel, startAuto, stopAuto]);

  const openEnvelope = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    setOpened(true);

    registerTimer(() => {
      setShowInvite(true);
    }, 3500);

    registerTimer(() => {
      setGone(true);
      spawnPetals();
      observeReveals();
      initAutoScroll();
    }, 2400);
  }, [initAutoScroll, observeReveals, registerTimer, spawnPetals]);

  // Sparkles & query params & auto-open
  useEffect(() => {
    document.title = `${CONFIG.eventName} — ${CONFIG.first} & ${CONFIG.second}`;

    const generated: Sparkle[] = Array.from({ length: 16 }, (_, i) => ({
      id: i,
      left: `${8 + Math.random() * 84}%`,
      top: `${6 + Math.random() * 88}%`,
      delay: `${(Math.random() * 3).toFixed(2)}s`,
    }));
    setSparkles(generated);

    const q = new URLSearchParams(window.location.search);
    const gTo = (q.get("to") || "").trim();
    const gD = (q.get("d") || "").trim();
    const rsvpBase = `https://wa.me/${CONFIG.phoneIntl}?text=`;

    if (gTo) {
      setGuestName(gTo);
      setGuestDesc(gD);
      setRsvpHref(
        rsvpBase +
          encodeURIComponent(
            `Assalam o Alaikum, this is ${gTo}. I will attend the Engagement Ceremony.`
          )
      );
    }

    let autoOpenTimer: ReturnType<typeof setTimeout> | undefined;

    if (q.has("create")) {
      const ok = !CONFIG.adminPin || window.prompt("Admin PIN") === CONFIG.adminPin;
      if (ok) {
        setMakerOpen(true);
      }
    } else {
      autoOpenTimer = setTimeout(() => {
        openEnvelope();
      }, CONFIG.autoOpenMs);
    }

    return () => {
      if (autoOpenTimer) clearTimeout(autoOpenTimer);
      timersRef.current.forEach((id) => clearTimeout(id));
      stopAuto();
    };
  }, [openEnvelope, stopAuto]);

  // Update maker link live
  useEffect(() => {
    if (!makerOpen || typeof window === "undefined") return;
    const base = window.location.origin + window.location.pathname;
    const n = mName.trim();
    const d = mDesc.trim();
    if (!n) {
      setMLink("Pehle guest ka naam likhein…");
      return;
    }
    const u = `${base}?to=${encodeURIComponent(n)}${
      d ? `&d=${encodeURIComponent(d)}` : ""
    }`;
    setMLink(u);
    setMWaHref(
      `https://wa.me/?text=${encodeURIComponent(
        `You are warmly invited to our Engagement Ceremony 💍\n${u}`
      )}`
    );
  }, [makerOpen, mName, mDesc]);

  // Countdown timer
  useEffect(() => {
    const target = new Date(CONFIG.eventISO).getTime();
    const pad = (n: number) => String(n).padStart(2, "0");

    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: pad(Math.floor(diff / 864e5)),
        hours: pad(Math.floor((diff % 864e5) / 36e5)),
        mins: pad(Math.floor((diff % 36e5) / 6e4)),
        secs: pad(Math.floor((diff % 6e4) / 1e3)),
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const handleToggleAuto = () => {
    const st = autoState.current;
    if (st.resumeT) clearTimeout(st.resumeT);
    if (st.on) {
      st.userPaused = true;
      stopAuto();
    } else {
      st.userPaused = false;
      startAuto();
    }
  };

  const handleCopyLink = async () => {
    const n = mName.trim();
    if (!n || typeof window === "undefined") {
      setMLink("Pehle guest ka naam likhein…");
      return;
    }
    const base = window.location.origin + window.location.pathname;
    const d = mDesc.trim();
    const u = `${base}?to=${encodeURIComponent(n)}${
      d ? `&d=${encodeURIComponent(d)}` : ""
    }`;
    setMLink(u);
    try {
      await navigator.clipboard.writeText(u);
      setCopied(true);
    } catch {
      window.prompt("Copy this link:", u);
    }
    setTimeout(() => setCopied(false), 1800);
  };

  const sealText = `${CONFIG.first[0] || ""}&${CONFIG.second[0] || ""}`;

  return (
    <>
      <style jsx global>{`
        :root {
          --wine: #33442a;
          --wine-2: #1e2918;
          --rose: #5f7848;
          --sage: #7b945f;
          --gold: #d6b77a;
          --gold-2: #efdfb8;
          --gold-3: #a88a4c;
          --ivory: #fff9eb;
          --ivory-2: #e8dfc9;
          --ink: #3d4a33;
          --script: "Great Vibes", "Snell Roundhand", cursive;
          --serif: "Cormorant Garamond", Georgia, serif;
          --caps: "Cinzel", "Times New Roman", serif;
          --goldtxt: linear-gradient(180deg, #b8985a, #f6e8c2 45%, #c4a366);
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          -webkit-tap-highlight-color: transparent;
        }
        html,
        body {
          height: 100%;
          background: #141c10;
          font-family: var(--serif);
          color: var(--ink);
        }
        body {
          display: flex;
          justify-content: center;
        }
        .app {
          position: relative;
          width: 100%;
          max-width: 480px;
          height: 100%;
          overflow: hidden;
          background: var(--wine-2);
          box-shadow: 0 0 60px rgba(0, 0, 0, 0.6);
        }
        .gt {
          background: var(--goldtxt);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          -webkit-text-fill-color: transparent;
        }
        svg.ic {
          display: block;
        }

        /* ---------- ENVELOPE ---------- */
        .envelope {
          position: absolute;
          inset: 0;
          z-index: 20;
          overflow: hidden;
          perspective: 900px;
          background:
            radial-gradient(
              ellipse at 50% 38%,
              rgba(255, 249, 235, 0.26),
              transparent 60%
            ),
            radial-gradient(
              ellipse at 50% 50%,
              transparent 55%,
              rgba(20, 32, 14, 0.55)
            ),
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Cpath d='M22 2l20 20-20 20L2 22z' fill='none' stroke='%23FFF9EB' stroke-opacity='.09'/%3E%3Ccircle cx='22' cy='22' r='1.6' fill='%23D6B77A' fill-opacity='.35'/%3E%3C/svg%3E"),
            linear-gradient(165deg, #90a975, #5d7547 55%, #3f5231);
          transition:
            opacity 1.1s ease 0.6s,
            visibility 0s linear 1.7s;
        }
        .envelope.gone {
          opacity: 0;
          visibility: hidden;
        }
        .envelope::before {
          content: "";
          position: absolute;
          inset: 14px;
          border: 1px solid rgba(214, 183, 122, 0.85);
          outline: 1px solid rgba(214, 183, 122, 0.4);
          outline-offset: 5px;
          pointer-events: none;
          z-index: 6;
        }
        .flap {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 54%;
          z-index: 3;
          transform-origin: top center;
          background: linear-gradient(180deg, #b3c997, #86a06a);
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          transition:
            transform 1.2s cubic-bezier(0.6, 0.05, 0.2, 1),
            opacity 0.6s ease 1s;
        }
        .flap::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.18),
            transparent 55%
          );
        }
        .envelope.open .flap {
          transform: rotateX(180deg);
          opacity: 0;
        }
        .fold {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background:
            linear-gradient(
              to top right,
              transparent 49.7%,
              rgba(214, 183, 122, 0.85) 50%,
              transparent 50.4%
            ),
            linear-gradient(
              to top left,
              transparent 49.7%,
              rgba(214, 183, 122, 0.85) 50%,
              transparent 50.4%
            );
        }
        .glow {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          z-index: 4;
          pointer-events: none;
          transform: translate(-50%, -50%) scale(0);
          background: radial-gradient(
            circle,
            #fffbea 0,
            #f6e2ad 35%,
            rgba(214, 183, 122, 0) 70%
          );
        }
        .envelope.open .glow {
          animation: flash 1.7s ease 0.8s forwards;
        }
        @keyframes flash {
          0% {
            transform: translate(-50%, -50%) scale(0);
          }
          100% {
            transform: translate(-50%, -50%) scale(60);
          }
        }
        .seal {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 112px;
          height: 112px;
          border: 0;
          border-radius: 50%;
          z-index: 7;
          cursor: pointer;
          transform: translate(-50%, -50%);
          font-family: var(--script);
          font-size: 36px;
          color: #6a5122;
          background: radial-gradient(
            circle at 35% 28%,
            #fff8e3,
            #ecd9a8 50%,
            #b8954f
          );
          box-shadow:
            0 10px 26px rgba(20, 32, 14, 0.55),
            inset 0 -5px 9px rgba(120, 90, 30, 0.35),
            inset 0 3px 7px rgba(255, 255, 255, 0.8),
            0 0 0 4px rgba(255, 249, 235, 0.55);
          animation: pulse 2.4s ease-in-out infinite;
          transition:
            transform 0.6s ease,
            opacity 0.6s ease;
        }
        .seal::before {
          content: "";
          position: absolute;
          inset: 8px;
          border-radius: 50%;
          border: 1.5px dashed rgba(106, 81, 34, 0.5);
        }
        .envelope.open .seal {
          transform: translate(-50%, -50%) scale(0.15) rotate(40deg);
          opacity: 0;
          animation: none;
        }
        @keyframes pulse {
          50% {
            box-shadow:
              0 10px 26px rgba(20, 32, 14, 0.55),
              inset 0 -5px 9px rgba(120, 90, 30, 0.35),
              inset 0 3px 7px rgba(255, 255, 255, 0.8),
              0 0 0 4px rgba(255, 249, 235, 0.55),
              0 0 0 18px rgba(255, 249, 235, 0.12);
          }
        }
        .es {
          position: absolute;
          width: 112px;
          height: 206px;
          color: var(--gold-2);
          opacity: 0.8;
          z-index: 6;
          pointer-events: none;
        }
        .es.tl {
          top: 26px;
          left: 20px;
          transform: rotate(22deg);
        }
        .es.tr {
          top: 26px;
          right: 20px;
          transform: scaleX(-1) rotate(22deg);
        }
        .es.bl {
          bottom: 26px;
          left: 20px;
          transform: rotate(158deg);
        }
        .es.br {
          bottom: 26px;
          right: 20px;
          transform: scaleX(-1) rotate(158deg);
        }
        .for {
          position: absolute;
          left: 0;
          right: 0;
          top: 15%;
          text-align: center;
          z-index: 7;
          padding: 0 56px;
          transition: opacity 0.5s;
        }
        .for small {
          display: block;
          font-family: var(--caps);
          font-size: 11px;
          letter-spacing: 0.38em;
          color: var(--ivory);
        }
        .for b {
          display: none;
          margin-top: 8px;
          font-family: var(--script);
          font-weight: 400;
          font-size: 38px;
        }
        .for.on b {
          display: block;
        }
        .env-names {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 15%;
          text-align: center;
          z-index: 7;
          color: var(--ivory);
          transition: opacity 0.5s;
        }
        .env-names small {
          display: block;
          font-family: var(--caps);
          font-size: 11px;
          letter-spacing: 0.36em;
        }
        .env-names .n {
          margin: 8px 0 6px;
          font-family: var(--script);
          font-size: 50px;
          line-height: 1.05;
        }
        .envelope.open .for,
        .envelope.open .env-names,
        .envelope.open .tap {
          opacity: 0;
        }
        .tap {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 7%;
          text-align: center;
          z-index: 7;
          font-family: var(--caps);
          font-size: 10px;
          letter-spacing: 0.4em;
          color: var(--gold-2);
          opacity: 0.8;
          transition: opacity 0.4s;
        }
        .sp {
          position: absolute;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--gold-2);
          box-shadow: 0 0 8px 2px rgba(239, 223, 184, 0.8);
          opacity: 0;
          z-index: 6;
          animation: tw 3.2s ease-in-out infinite;
        }
        @keyframes tw {
          50% {
            opacity: 1;
            transform: scale(1.7);
          }
        }
        .sprig {
          position: absolute;
          color: var(--gold);
          opacity: 0.4;
          pointer-events: none;
        }
        .hs1 {
          width: 86px;
          height: 160px;
          bottom: 40px;
          left: 26px;
          transform: rotate(-18deg);
        }
        .hs2 {
          width: 86px;
          height: 160px;
          top: 40px;
          right: 26px;
          transform: rotate(162deg);
        }

        /* ---------- INVITATION ---------- */
        .invite {
          position: absolute;
          inset: 0;
          overflow-y: auto;
          overflow-x: hidden;
          scroll-behavior: smooth;
          background: var(--ivory);
          opacity: 0;
          transform: scale(0.97);
          transition:
            opacity 1.4s ease,
            transform 1.6s ease;
        }
        .invite.show {
          opacity: 1;
          transform: none;
        }
        .invite::-webkit-scrollbar {
          width: 0;
        }
        section {
          position: relative;
          padding: 64px 28px;
          text-align: center;
        }
        .reveal {
          opacity: 0;
          transform: translateY(28px);
          transition:
            opacity 0.9s ease,
            transform 0.9s ease;
          transition-delay: var(--d, 0s);
        }
        .reveal.in {
          opacity: 1;
          transform: none;
        }

        /* hero */
        .hero {
          min-height: 100%;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--ivory);
          background:
            radial-gradient(
              ellipse at 50% 18%,
              rgba(214, 183, 122, 0.28),
              transparent 58%
            ),
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpath d='M30 4l8 26-8 26-8-26z' fill='none' stroke='%23D6B77A' stroke-opacity='.1'/%3E%3C/svg%3E"),
            linear-gradient(180deg, #4c6339, #1e2918);
        }
        .frame {
          position: absolute;
          inset: 16px;
          border: 1px solid rgba(214, 183, 122, 0.7);
        }
        .frame::after {
          content: "";
          position: absolute;
          inset: 6px;
          border: 1px solid rgba(214, 183, 122, 0.3);
        }
        .corner {
          position: absolute;
          width: 46px;
          height: 46px;
          color: var(--gold);
          background: #2b3a22;
          padding: 7px;
          border-radius: 50%;
        }
        .corner.tl {
          top: -23px;
          left: -23px;
        }
        .corner.tr {
          top: -23px;
          right: -23px;
        }
        .corner.bl {
          bottom: -23px;
          left: -23px;
        }
        .corner.br {
          bottom: -23px;
          right: -23px;
        }
        .hero-in {
          position: relative;
          z-index: 1;
          padding: 40px 36px;
          width: 100%;
        }
        .eyebrow {
          font-family: var(--caps);
          font-size: 13px;
          letter-spacing: 0.38em;
          text-transform: uppercase;
          color: var(--gold-2);
        }
        .sub {
          margin: 10px 0 0;
          font-style: italic;
          font-size: 18px;
          opacity: 0.8;
        }
        .names {
          margin: 30px 0 24px;
          font-family: var(--script);
          font-size: 68px;
          line-height: 1.02;
          font-weight: 400;
        }
        .names .amp {
          display: block;
          font-size: 34px;
          margin: 4px 0;
          -webkit-text-fill-color: var(--gold);
          color: var(--gold);
        }
        .dt {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          font-family: var(--caps);
          letter-spacing: 0.2em;
        }
        .dt i {
          flex: 0 0 38px;
          height: 1px;
          background: var(--gold);
        }
        .dt b {
          font-weight: 500;
          font-size: 20px;
          color: var(--gold-2);
        }
        .dt-s {
          margin-top: 10px;
          font-size: 13px;
          letter-spacing: 0.3em;
          text-transform: uppercase;
          font-family: var(--caps);
          opacity: 0.75;
        }
        .scroll {
          position: absolute;
          bottom: 38px;
          left: 0;
          right: 0;
          font-family: var(--caps);
          font-size: 11px;
          letter-spacing: 0.38em;
          color: var(--gold);
          animation: bob 2.2s ease-in-out infinite;
        }
        .scroll::after {
          content: "";
          display: block;
          width: 1px;
          height: 28px;
          margin: 10px auto 0;
          background: linear-gradient(var(--gold), transparent);
        }
        @keyframes bob {
          50% {
            transform: translateY(7px);
          }
        }

        /* common */
        h2 {
          font-family: var(--script);
          font-weight: 400;
          font-size: 44px;
          line-height: 1.1;
          color: var(--sage);
        }
        .orn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 12px auto 22px;
          color: var(--gold);
          max-width: 240px;
        }
        .orn::before,
        .orn::after {
          content: "";
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold));
        }
        .orn::after {
          transform: scaleX(-1);
        }
        .orn svg {
          width: 24px;
          height: 24px;
        }
        .lead {
          font-size: 22px;
          line-height: 1.55;
          font-style: italic;
          max-width: 350px;
          margin: 0 auto;
        }
        .lead b {
          font-weight: 600;
          font-style: normal;
          color: var(--wine);
        }
        .alt {
          background: linear-gradient(180deg, var(--ivory-2), var(--ivory));
        }

        .guest {
          display: none;
          margin: 0 auto 34px;
          max-width: 340px;
          padding: 24px 18px;
          position: relative;
          border: 1px solid var(--gold);
          background: rgba(255, 255, 255, 0.6);
          box-shadow:
            inset 0 0 0 5px rgba(251, 243, 234, 1),
            inset 0 0 0 6px rgba(214, 183, 122, 0.4);
        }
        .guest.on {
          display: block;
        }
        .guest small {
          font-family: var(--caps);
          font-size: 11px;
          letter-spacing: 0.36em;
          color: var(--rose);
        }
        .guest b {
          display: block;
          margin: 8px 0 4px;
          font-family: var(--script);
          font-weight: 400;
          font-size: 40px;
          line-height: 1.1;
          color: var(--wine);
        }
        .guest p {
          font-size: 19px;
          font-style: italic;
          line-height: 1.4;
        }

        .count {
          display: flex;
          justify-content: center;
          gap: 10px;
        }
        .count div {
          flex: 1;
          max-width: 80px;
          padding: 16px 0 12px;
          border: 1px solid rgba(214, 183, 122, 0.8);
          border-radius: 50px 50px 12px 12px;
          background: rgba(255, 255, 255, 0.55);
        }
        .count b {
          display: block;
          font-family: var(--caps);
          font-size: 28px;
          font-weight: 600;
          color: var(--wine);
        }
        .count span {
          font-size: 11px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--rose);
          font-family: var(--caps);
        }

        .timeline {
          position: relative;
          max-width: 350px;
          margin: 30px auto 0;
        }
        .timeline::before {
          content: "";
          position: absolute;
          left: 50%;
          top: 6px;
          bottom: 6px;
          width: 1px;
          background: linear-gradient(var(--gold), var(--rose), var(--gold));
        }
        .ev {
          display: grid;
          grid-template-columns: 1fr 34px 1fr;
          align-items: center;
          margin-bottom: 34px;
        }
        .ev .t {
          text-align: right;
          font-family: var(--caps);
          font-size: 20px;
          font-weight: 600;
          color: var(--wine);
        }
        .ev .d {
          text-align: left;
          font-size: 21px;
          line-height: 1.15;
          color: var(--ink);
        }
        .ev .d small {
          display: block;
          margin-top: 3px;
          font-size: 15px;
          font-style: italic;
          opacity: 0.65;
        }
        .dot {
          width: 14px;
          height: 14px;
          margin: auto;
          transform: rotate(45deg);
          z-index: 1;
          background: linear-gradient(135deg, var(--gold-2), var(--gold-3));
          box-shadow:
            0 0 0 4px var(--ivory),
            0 0 0 5px var(--gold);
        }

        .venue {
          position: relative;
          max-width: 350px;
          margin: 0 auto;
          padding: 34px 20px 30px;
          border: 1px solid var(--gold);
          background: rgba(255, 255, 255, 0.55);
          box-shadow:
            inset 0 0 0 6px var(--ivory),
            inset 0 0 0 7px rgba(214, 183, 122, 0.4),
            0 18px 40px rgba(50, 70, 35, 0.14);
        }
        .venue h3 {
          font-family: var(--script);
          font-weight: 400;
          font-size: 52px;
          line-height: 1;
          color: var(--wine);
        }
        .venue p {
          font-size: 20px;
          line-height: 1.5;
          margin-top: 8px;
        }
        .venue .when {
          font-family: var(--caps);
          font-size: 13px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--rose);
          margin-top: 14px;
        }
        .btns {
          display: flex;
          gap: 10px;
          justify-content: center;
          flex-wrap: wrap;
          margin-top: 24px;
        }
        .btn {
          display: inline-block;
          padding: 14px 30px;
          border-radius: 40px;
          border: 1px solid var(--rose);
          cursor: pointer;
          text-decoration: none;
          font-family: var(--caps);
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: #fff;
          background: linear-gradient(135deg, var(--rose), var(--wine));
          box-shadow: 0 8px 18px rgba(50, 70, 35, 0.3);
          transition: transform 0.25s;
        }
        .btn:active {
          transform: scale(0.96);
        }
        .btn.ghost {
          background: transparent;
          color: var(--rose);
          box-shadow: none;
        }

        footer {
          padding: 56px 24px 70px;
          text-align: center;
          color: var(--ivory);
          background:
            radial-gradient(
              ellipse at 50% 0,
              rgba(214, 183, 122, 0.22),
              transparent 60%
            ),
            linear-gradient(180deg, #4c6339, #1e2918);
        }
        footer .love {
          font-family: var(--script);
          font-size: 42px;
          line-height: 1.15;
        }
        footer p {
          margin: 14px auto 0;
          max-width: 320px;
          font-size: 19px;
          font-style: italic;
          opacity: 0.85;
          line-height: 1.45;
        }
        .phone {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 26px;
          padding: 12px 24px;
          border: 1px solid var(--gold);
          border-radius: 40px;
          text-decoration: none;
          color: var(--gold-2);
          font-family: var(--caps);
          font-size: 15px;
          letter-spacing: 0.16em;
        }
        .phone small {
          font-size: 10px;
          letter-spacing: 0.3em;
          opacity: 0.7;
        }

        /* auto-scroll play/pause button */
        .autobtn {
          position: absolute;
          right: 16px;
          bottom: calc(18px + env(safe-area-inset-bottom, 0px));
          z-index: 25;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid var(--gold);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(30, 41, 24, 0.78);
          color: var(--gold-2);
          font-size: 14px;
          letter-spacing: 0;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          opacity: 0;
          visibility: hidden;
          transition:
            opacity 0.8s ease,
            transform 0.2s;
        }
        .autobtn.show {
          opacity: 0.9;
          visibility: visible;
        }
        .autobtn:active {
          transform: scale(0.92);
        }

        /* admin maker */
        .maker {
          position: absolute;
          inset: 0;
          z-index: 60;
          overflow-y: auto;
          padding: 40px 22px;
          background: linear-gradient(180deg, var(--ivory), var(--ivory-2));
          display: none;
          text-align: center;
        }
        .maker.on {
          display: block;
        }
        .maker label {
          display: block;
          margin: 18px 0 6px;
          text-align: left;
          font-family: var(--caps);
          font-size: 12px;
          letter-spacing: 0.2em;
          color: var(--rose);
        }
        .maker input,
        .maker textarea {
          width: 100%;
          padding: 13px 14px;
          border: 1px solid var(--gold);
          border-radius: 10px;
          font: 19px var(--serif);
          background: #fff;
          color: var(--ink);
        }
        .maker textarea {
          min-height: 84px;
          resize: vertical;
        }
        .maker .out {
          margin: 18px 0 4px;
          padding: 12px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.75);
          border: 1px dashed var(--rose);
          font-size: 14px;
          word-break: break-all;
          text-align: left;
        }

        .petal {
          position: absolute;
          top: -30px;
          z-index: 30;
          pointer-events: none;
          width: 12px;
          height: 16px;
          border-radius: 80% 0 80% 0;
          background: linear-gradient(135deg, #a9c186, #7b945f);
          opacity: 0.8;
          animation: fall linear forwards;
        }
        @keyframes fall {
          to {
            transform: translate(var(--dx), 110vh) rotate(var(--rot));
          }
        }
        @media (prefers-reduced-motion: reduce) {
          * {
            animation: none !important;
            transition-duration: 0.01s !important;
          }
        }
      `}</style>

      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <symbol id="rose" viewBox="0 0 100 100">
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M50 46a4 4 0 1 1-4 4a9 9 0 1 1 9 9a15 15 0 1 1-15-15a22 22 0 1 1 22 22" />
            <path
              d="M20 78c8-2 14-8 16-16M80 78c-8-2-14-8-16-16"
              strokeWidth="2.5"
            />
          </g>
        </symbol>
        <symbol id="sprig" viewBox="0 0 100 200">
          <path
            d="M50 198C46 140 54 70 62 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g fill="currentColor">
            <ellipse
              cx="38"
              cy="172"
              rx="15"
              ry="6"
              transform="rotate(-38 38 172)"
            />
            <ellipse
              cx="62"
              cy="152"
              rx="15"
              ry="6"
              transform="rotate(38 62 152)"
            />
            <ellipse
              cx="38"
              cy="132"
              rx="15"
              ry="6"
              transform="rotate(-38 38 132)"
            />
            <ellipse
              cx="64"
              cy="112"
              rx="14"
              ry="5.5"
              transform="rotate(38 64 112)"
            />
            <ellipse
              cx="42"
              cy="92"
              rx="14"
              ry="5.5"
              transform="rotate(-38 42 92)"
            />
            <ellipse
              cx="66"
              cy="72"
              rx="13"
              ry="5"
              transform="rotate(38 66 72)"
            />
            <ellipse
              cx="48"
              cy="52"
              rx="12"
              ry="5"
              transform="rotate(-38 48 52)"
            />
            <ellipse
              cx="68"
              cy="34"
              rx="11"
              ry="4.5"
              transform="rotate(38 68 34)"
            />
            <ellipse
              cx="62"
              cy="12"
              rx="9"
              ry="4"
              transform="rotate(-70 62 12)"
            />
          </g>
        </symbol>
      </svg>

      <div className="app" id="app" ref={appRef}>
        {/* Envelope intro (opens automatically) */}
        <div
          className={`envelope${opened ? " open" : ""}${gone ? " gone" : ""}`}
          id="envelope"
        >
          <div className="fold" />
          <div className="flap" />
          <div className="glow" />
          <svg className="es tl ic">
            <use href="#sprig" />
          </svg>
          <svg className="es tr ic">
            <use href="#sprig" />
          </svg>
          <svg className="es bl ic">
            <use href="#sprig" />
          </svg>
          <svg className="es br ic">
            <use href="#sprig" />
          </svg>
          <div className={`for${guestName ? " on" : ""}`} id="forBox">
            <small>YOU ARE INVITED</small>
            <b className="gt" id="forName">
              {guestName}
            </b>
          </div>
          <button
            type="button"
            className="seal"
            id="seal"
            aria-label="Open invitation"
            onClick={openEnvelope}
          >
            {sealText}
          </button>
          <div className="env-names">
            <small>ENGAGEMENT CEREMONY</small>
            <div className="n gt" id="envN">
              {CONFIG.first} &amp; {CONFIG.second}
            </div>
            <small id="envDate">{CONFIG.dateShort}</small>
          </div>
          <div className="tap">OPENING…</div>
          {sparkles.map((sp) => (
            <i
              key={sp.id}
              className="sp"
              style={{
                left: sp.left,
                top: sp.top,
                animationDelay: sp.delay,
              }}
            />
          ))}
        </div>

        {/* Invitation */}
        <main
          className={`invite${showInvite ? " show" : ""}`}
          id="invite"
          ref={inviteRef}
        >
          <section className="hero">
            <div className="frame">
              <svg className="corner tl ic">
                <use href="#rose" />
              </svg>
              <svg className="corner tr ic">
                <use href="#rose" />
              </svg>
              <svg className="corner bl ic">
                <use href="#rose" />
              </svg>
              <svg className="corner br ic">
                <use href="#rose" />
              </svg>
            </div>
            <svg className="sprig hs1 ic">
              <use href="#sprig" />
            </svg>
            <svg className="sprig hs2 ic">
              <use href="#sprig" />
            </svg>
            <div className="hero-in">
              <div className="reveal">
                <div className="eyebrow" id="evName">
                  {CONFIG.eventName}
                </div>
                <div className="sub">Together with their families</div>
              </div>
              <div
                className="names reveal"
                style={{ "--d": "0.25s" } as React.CSSProperties}
              >
                <span className="gt" id="n1">
                  {CONFIG.first}
                </span>
                <span className="amp">&amp;</span>
                <span className="gt" id="n2">
                  {CONFIG.second}
                </span>
              </div>
              <div
                className="reveal"
                style={{ "--d": "0.5s" } as React.CSSProperties}
              >
                <div className="dt">
                  <i />
                  <b id="dateText">{CONFIG.dateShort}</b>
                  <i />
                </div>
                <div className="dt-s" id="dayText">
                  {CONFIG.dayName}
                </div>
              </div>
            </div>
            <div className="scroll">SCROLL DOWN</div>
          </section>

          <section>
            <div
              className={`guest reveal${guestName ? " on" : ""}`}
              id="guest"
            >
              <small>DEAR</small>
              <b id="gName">{guestName}</b>
              {guestDesc ? <p id="gDesc">{guestDesc}</p> : null}
            </div>
            <div className="reveal">
              <h2>With Joy in Our Hearts</h2>
              <div className="orn">
                <svg className="ic">
                  <use href="#rose" />
                </svg>
              </div>
              <p className="lead">
                <b id="host">{CONFIG.host}</b> warmly invite you to celebrate
                the Engagement Ceremony of <b id="n1b">{CONFIG.first}</b> &amp;{" "}
                <b id="n2b">{CONFIG.second}</b>.
              </p>
            </div>
          </section>

          <section className="alt">
            <div className="reveal">
              <h2>The Celebration Begins In</h2>
              <div className="orn">
                <svg className="ic">
                  <use href="#rose" />
                </svg>
              </div>
              <div className="count">
                <div>
                  <b id="cd">{countdown.days}</b>
                  <span>Days</span>
                </div>
                <div>
                  <b id="ch">{countdown.hours}</b>
                  <span>Hours</span>
                </div>
                <div>
                  <b id="cm">{countdown.mins}</b>
                  <span>Min</span>
                </div>
                <div>
                  <b id="cs">{countdown.secs}</b>
                  <span>Secs</span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="reveal">
              <h2>Schedule of Events</h2>
              <div className="orn">
                <svg className="ic">
                  <use href="#rose" />
                </svg>
              </div>
              <div className="timeline" id="timeline">
                {CONFIG.events.map((ev, idx) => (
                  <div className="ev" key={idx}>
                    <div className="t">{ev.time}</div>
                    <div className="dot" />
                    <div className="d">
                      {ev.title}
                      <small>{ev.sub}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="alt">
            <div className="reveal">
              <h2>Location</h2>
              <div className="orn">
                <svg className="ic">
                  <use href="#rose" />
                </svg>
              </div>
              <div className="venue">
                <h3
                  className="gt"
                  id="vName"
                  style={{
                    margin: "20px",
                    padding: "10px",
                    background: "none",
                    WebkitBackgroundClip: "initial",
                    backgroundClip: "initial",
                    WebkitTextFillColor: "#33442a",
                    color: "#33442a",
                  }}
                >
                  {CONFIG.venue}
                </h3>
                <div className="when" id="vDate">
                  {CONFIG.dateLong}
                </div>
                <p id="vAddr">{CONFIG.address || ""}</p>
                <div className="btns">
                  <a
                    className="btn"
                    id="mapBtn"
                    href={CONFIG.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Map
                  </a>
                  <a
                    className="btn ghost"
                    id="rsvpBtn"
                    href={rsvpHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    RSVP
                  </a>
                </div>
              </div>
            </div>
          </section>

          <footer>
            <div className="reveal">
              <div className="love gt">
                With Love,
                <br />
                <span id="n1c">{CONFIG.host}</span>
              </div>
              <p>
                Your gracious presence will add joy and honor to our
                celebration.
              </p>
              <a
                className="phone"
                id="phone"
                href={`tel:+${CONFIG.phoneIntl}`}
              >
                <small>CALL</small>
                <span id="phoneTxt">{CONFIG.phoneDisplay}</span>
              </a>
            </div>
          </footer>
        </main>

        {/* Auto-scroll play / pause */}
        <button
          type="button"
          className={`autobtn${showAutoBtn ? " show" : ""}`}
          id="autoBtn"
          aria-label={isAutoScrolling ? "Pause auto scroll" : "Play auto scroll"}
          title="Auto scroll"
          onClick={handleToggleAuto}
        >
          {isAutoScrolling ? "❚❚" : "▶"}
        </button>

        {/* Admin: open your-site/?create */}
        <div className={`maker${makerOpen ? " on" : ""}`} id="maker">
          <h2>Create Guest Invitation</h2>
          <div className="orn">
            <svg className="ic">
              <use href="#rose" />
            </svg>
          </div>
          <label htmlFor="mName">GUEST NAME</label>
          <input
            id="mName"
            value={mName}
            onChange={(e) => setMName(e.target.value)}
            placeholder="e.g. Ali Ahmed & Family"
          />
          <label htmlFor="mDesc">DESCRIPTION</label>
          <textarea
            id="mDesc"
            value={mDesc}
            onChange={(e) => setMDesc(e.target.value)}
            placeholder="e.g. Our dear cousin from Lahore"
          />
          <div className="out" id="mOut">
            {mLink}
          </div>
          <div className="btns">
            <button
              type="button"
              className="btn"
              id="mCopy"
              onClick={handleCopyLink}
            >
              {copied ? "Copied ✓" : "Copy Link"}
            </button>
            <a
              className="btn ghost"
              id="mWa"
              href={mWaHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Send WhatsApp
            </a>
          </div>
        </div>
      </div>
    </>
  );
}