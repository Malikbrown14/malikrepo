import { useEffect, useRef, useState } from "react";

type Mode = "home" | "reel";

export default function LandingPage() {
  const [mode, setMode] = useState<Mode>("home");
  const [isBlurred, setIsBlurred] = useState(false);

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const heroRef = useRef<HTMLDivElement | null>(null);

  // Reel state
  const reelVideoRef = useRef<HTMLVideoElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const videos = ["Aja", "MD", "Sprite", "Downy", "Coco"]; // order of your spots

  // Instagram handles of brands you’ve worked with
  const brandHandles = [
    { label: "Nike", handle: "@nike", url: "https://www.instagram.com/nike" },
    {
      label: "Whatnot",
      handle: "@whatnot",
      url: "https://www.instagram.com/whatnot",
    },
    {
      label: "Sprite",
      handle: "@sprite",
      url: "https://www.instagram.com/sprite",
    },
    {
      label: "Downy",
      handle: "@downy",
      url: "https://www.instagram.com/downy",
    },
    {
      label: "McDonald's",
      handle: "@mcdonalds",
      url: "https://www.instagram.com/mcdonalds",
    },
    {
      label: "Wells Fargo",
      handle: "@wellsfargo",
      url: "https://www.instagram.com/wellsfargo",
    },
  ];

  // BACKGROUND VIDEO ROTATION (HOME MODE)
  useEffect(() => {
    // start all videos at 1 second
    videoRefs.current.forEach((video) => {
      if (video) video.currentTime = 1;
    });

    let index = 0;

    const playNext = () => {
      videoRefs.current.forEach((v) => {
        if (v) v.style.opacity = "0";
      });

      const current = videoRefs.current[index];
      if (current) {
        current.style.opacity = "1";
        current.play().catch(() => {});
      }

      index = (index + 1) % videoRefs.current.length;
    };

    playNext();
    const interval = setInterval(playNext, 15000);

    return () => clearInterval(interval);
  }, []);

  // BLUR WHEN HERO SCROLLS OUT (HOME MODE ONLY)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsBlurred(!entries[0].isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  // When we change reel video index or enter reel mode, restart and play with sound
  useEffect(() => {
    if (mode !== "reel") return;
    const video = reelVideoRef.current;
    if (!video) return;

    video.currentTime = 0;
    video.muted = false;

    video.play().catch(() => {});
  }, [mode, currentIndex]);

  // Handlers for switching modes
  const goToReel = () => {
    setCurrentIndex(0); // start at Aja
    setMode("reel");
    setIsBlurred(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goHome = () => {
    // pause reel if playing and reset it
    if (reelVideoRef.current) {
      reelVideoRef.current.pause();
      reelVideoRef.current.currentTime = 0;
    }

    setMode("home");
    setCurrentIndex(0);
    setIsBlurred(false); // reset blur so background is clean at top

    // Immediately restart background sequence with Aja visible
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      video.pause();
      video.muted = true;
      video.currentTime = 1;

      if (i === 0) {
        // Aja
        video.style.opacity = "1";
        video.play().catch(() => {});
      } else {
        video.style.opacity = "0";
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Reel navigation
  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % videos.length);
  };

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + videos.length) % videos.length);
  };

  const handleReelEnded = () => {
    // Auto-advance when video finishes
    goNext();
  };

  return (
    <div className="relative w-full min-h-screen text-white">
      {/* TOGGLE TEXT BUTTON (TOP LEFT) */}
      <header className="fixed top-4 left-4 z-30">
        {mode === "home" ? (
          <button
            onClick={goToReel}
            className="text-xs md:text-sm uppercase tracking-[0.25em] text-white/80 hover:text-white hover:underline transition"
          >
            Reel
          </button>
        ) : (
          <button
            onClick={goHome}
            className="text-xs md:text-sm uppercase tracking-[0.25em] text-white hover:text-white hover:underline transition"
          >
            Home
          </button>
        )}
      </header>

      {/* BACKGROUND LAYER */}
      {mode === "home" ? (
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div
            className={`absolute inset-0 transition-all duration-700 ${
              isBlurred ? "blur-2xl" : "blur-0"
            }`}
          >
            {videos.map((name, i) => (
              <video
                key={i}
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                src={`/videos/${name}.mp4`}
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700 opacity-0"
                muted
                playsInline
              />
            ))}
          </div>
          <div className="absolute inset-0 bg-black/40" />
        </div>
      ) : (
        // REEL MODE BACKGROUND (the reel video itself full-screen)
        <div className="fixed inset-0 z-0 bg-black">
          <video
            ref={reelVideoRef}
            src={`/videos/${videos[currentIndex]}.mp4`}
            className="w-full h-full object-contain md:object-contain"
            playsInline
            onEnded={handleReelEnded}
          />
        </div>
      )}

      {/* FOREGROUND CONTENT */}
      {mode === "home" ? (
        <main className="relative z-10">
          {/* HERO SECTION */}
          <section
            ref={heroRef}
            className="flex flex-col items-center justify-center min-h-screen px-4 text-center"
          >
            <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)]">
              Malik Brown
            </h1>
            <p className="mt-6 text-xl md:text-3xl max-w-3xl font-semibold tracking-wide drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)]">
              Grammy-nominated composer behind multiple Clio Award–winning
              global advertising campaigns.
            </p>
          </section>

          {/* BIO SECTION */}
          <section className="relative px-6 py-16 md:py-24 max-w-5xl mx-auto">
            <div className="grid gap-10 items-center md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.5fr)]">
              {/* IMAGE */}
              <div className="relative aspect-[4/5] w-full max-w-sm mx-auto rounded-3xl overflow-hidden border border-white/10 shadow-xl bg-black/40 backdrop-blur-sm">
                <img
                  src="/Malik.jpg"
                  alt="Malik Brown"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* BIO TEXT */}
              <div className="space-y-4 md:space-y-6 text-left">
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                  About Malik
                </h2>
                <p className="text-lg md:text-xl text-white/80 leading-relaxed">
                  Malik Brown is a Grammy-nominated composer and producer
                  crafting bold, emotionally charged music for global brands.
                  His work spans award-winning campaigns for household names,
                  with a focus on rhythm, texture, and storytelling.
                </p>
                <p className="text-base md:text-lg text-white/70 leading-relaxed">
                  From intimate, minimalist scores to high-energy, beat-driven
                  anthems, Malik&apos;s sound bridges contemporary production
                  and cinematic impact—designed to make every frame feel bigger.
                </p>
                <p className="text-sm md:text-base text-white/60 leading-relaxed">
                  Currently based in the U.S., he collaborates with agencies,
                  directors, and brands worldwide on commercials, digital
                  content, and bespoke sonic identities.
                </p>
              </div>
            </div>
          </section>

          {/* BRAND HANDLES SECTION */}
          <section className="w-full py-12 mt-4 border-t border-white/10">
            <div className="max-w-5xl mx-auto px-6">
              <p className="text-xs uppercase tracking-[0.3em] text-white/50 text-center mb-6">
                Selected Collaborations
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
                {brandHandles.map((brand) => (
                  <a
                    key={brand.handle}
                    href={brand.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs md:text-sm px-3 py-1.5 rounded-full border border-white/20 bg-black/40 text-white/70 hover:text-white hover:border-white/60 hover:bg-white/5 transition-colors duration-200"
                  >
                    <span className="text-white/40 mr-1">@</span>
                    <span className="font-medium">
                      {brand.handle.replace("@", "")}
                    </span>
                    <span className="hidden md:inline text-white/40 ml-1">
                      · {brand.label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </section>

          {/* CONTACT SECTION */}
          <section className="w-full py-10 mt-2 text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-white/50 mb-3">
              Contact
            </p>

            <a
              href="mailto:Reachmalik95@gmail.com"
              className="text-lg md:text-xl font-medium text-white/80 hover:text-white hover:underline transition duration-200"
            >
              Reachmalik95@gmail.com
            </a>
          </section>

          <div className="h-24" />
        </main>
      ) : (
        // REEL MODE FOREGROUND UI (ARROWS + LABEL)
        <main className="relative z-10 flex items-center justify-center h-screen px-4">
          {/* LEFT ARROW */}
          <button
            onClick={goPrev}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-4xl md:text-5xl text-white/80 hover:text-white transition"
          >
            ‹
          </button>

          {/* RIGHT ARROW */}
          <button
            onClick={goNext}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-4xl md:text-5xl text-white/80 hover:text-white transition"
          >
            ›
          </button>

          {/* CURRENT SPOT NAME */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center px-4 py-2 rounded-full bg-black/50 border border-white/20 text-xs md:text-sm tracking-[0.2em] uppercase">
            {videos[currentIndex]}
          </div>
        </main>
      )}
    </div>
  );
}
