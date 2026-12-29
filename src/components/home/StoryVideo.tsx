"use client";

import { useEffect, useRef, useState } from "react";

type StoryVideoProps = {
  src: string;
  poster: string;
  label: string;
};

/** Downloads the video and its cover only when the visitor is about to scroll to it. */
export function StoryVideo({ src, poster, label }: StoryVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!("IntersectionObserver" in window)) {
      setIsNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!isNear || !video) return;
    video.muted = true;
    // Autoplay can be refused (e.g. battery saver); the poster then stays.
    video.play().catch(() => {});
  }, [isNear]);

  return (
    <video
      ref={ref}
      className="vt-story__video"
      src={isNear ? src : undefined}
      poster={isNear ? poster : undefined}
      loop
      muted
      playsInline
      preload="none"
      disablePictureInPicture
      disableRemotePlayback
      aria-label={label}
    />
  );
}
