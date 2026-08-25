import { useEffect, useRef, useState } from "react";

const VIDEO_SRC =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260715_090628_7052d8a6-a094-4341-a4a2-ad58493a67a9.mp4";

const CAPTURE_MAX_WIDTH = 960;
const PLAYBACK_FPS = 30;
const PLAYBACK_INTERVAL_MS = 1000 / PLAYBACK_FPS;

interface RVFCMetadata {
  mediaTime: number;
  [key: string]: unknown;
}

type VideoWithRVFC = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: (now: number, metadata: RVFCMetadata) => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

/**
 * Plays the source video once, capturing every frame to small offscreen
 * canvases as it goes. When the video ends, playback switches to a single
 * <canvas> that ping-pongs through the captured frames forever (forward to
 * the last frame, then back to the first) — a "boomerang" loop, at a fixed
 * 30fps independent of the source video's own frame rate.
 */
export function BoomerangVideoBg() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLCanvasElement[]>([]);
  const lastCapturedTimeRef = useRef<number>(-1);
  const captureHandleRef = useRef<number | null>(null);
  const capturingRef = useRef(false);

  const [framesReady, setFramesReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current as VideoWithRVFC | null;
    if (!video) return;

    function captureFrame() {
      const v = videoRef.current;
      if (!v || v.videoWidth === 0) return;
      const width = Math.min(CAPTURE_MAX_WIDTH, v.videoWidth);
      const height = Math.round((width / v.videoWidth) * v.videoHeight);

      const frame = document.createElement("canvas");
      frame.width = width;
      frame.height = height;
      const ctx = frame.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(v, 0, 0, width, height);
      framesRef.current.push(frame);
    }

    function scheduleCapture() {
      if (!capturingRef.current) return;
      const v = videoRef.current as VideoWithRVFC | null;
      if (!v) return;

      if (typeof v.requestVideoFrameCallback === "function") {
        captureHandleRef.current = v.requestVideoFrameCallback((_now, metadata) => {
          if (!capturingRef.current) return;
          if (metadata.mediaTime !== lastCapturedTimeRef.current) {
            lastCapturedTimeRef.current = metadata.mediaTime;
            captureFrame();
          }
          scheduleCapture();
        });
      } else {
        captureHandleRef.current = requestAnimationFrame(() => {
          if (!capturingRef.current) return;
          const v2 = videoRef.current;
          if (v2 && v2.currentTime !== lastCapturedTimeRef.current) {
            lastCapturedTimeRef.current = v2.currentTime;
            captureFrame();
          }
          scheduleCapture();
        });
      }
    }

    function stopCapture() {
      capturingRef.current = false;
      const v = videoRef.current as VideoWithRVFC | null;
      if (captureHandleRef.current != null) {
        if (v?.cancelVideoFrameCallback) {
          v.cancelVideoFrameCallback(captureHandleRef.current);
        } else {
          cancelAnimationFrame(captureHandleRef.current);
        }
        captureHandleRef.current = null;
      }
    }

    function handleLoadedData() {
      videoRef.current?.play().catch(() => {
        // Autoplay can still be blocked in some environments; frames simply
        // never populate and the raw <video> continues to show (see JSX).
      });
    }

    function handlePlay() {
      capturingRef.current = true;
      lastCapturedTimeRef.current = -1;
      framesRef.current = [];
      scheduleCapture();
    }

    function handleEnded() {
      stopCapture();
      setFramesReady(framesRef.current.length > 0);
    }

    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("play", handlePlay);
    video.addEventListener("ended", handleEnded);

    return () => {
      stopCapture();
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  useEffect(() => {
    if (!framesReady) return;
    const frames = framesRef.current;
    const canvas = displayCanvasRef.current;
    if (!canvas || frames.length === 0) return;

    canvas.width = frames[0].width;
    canvas.height = frames[0].height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let index = 0;
    let direction = 1;

    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frames[index], 0, 0);
    }
    draw();

    const timer = window.setInterval(() => {
      index += direction;
      if (index >= frames.length - 1) {
        index = frames.length - 1;
        direction = -1;
      } else if (index <= 0) {
        index = 0;
        direction = 1;
      }
      draw();
    }, PLAYBACK_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [framesReady]);

  return (
    <div className="absolute inset-0 z-0">
      <div className="scale-[1.15] origin-top overflow-hidden w-full h-full">
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          muted
          playsInline
          preload="auto"
          crossOrigin="anonymous"
          className="w-full h-full object-cover object-top"
          style={{ display: framesReady ? "none" : "block" }}
        />
        <canvas
          ref={displayCanvasRef}
          className="w-full h-full object-cover object-top"
          style={{ display: framesReady ? "block" : "none" }}
        />
      </div>
    </div>
  );
}
