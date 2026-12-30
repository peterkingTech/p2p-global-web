import Image from "next/image";
import { getMedia } from "@/content/media";
import Scene from "@/components/media/Scene";

type Props = {
  mediaKey: string;
  className?: string;
  kenBurns?: boolean;
  grain?: boolean;
  vignette?: boolean;
  /** How wide the panel shows, so the browser fetches a photo of the right size. Full width unless a card says less. */
  sizes?: string;
  /** Drift against the scroll by this share (e.g. 0.1); the picture is oversized so no edge shows. */
  parallax?: number;
  children?: React.ReactNode;
};

/**
 * Renders the background for a cinematic panel: a real video, else a real
 * photo, else a generated gradient + line-art glyph. Priority and asset
 * choice both live in content/media.ts — swapping in official P2P footage
 * later means only editing that file, not call sites.
 */
export default function CinematicMedia({
  mediaKey,
  className = "",
  kenBurns = false,
  grain = true,
  vignette = true,
  sizes = "100vw",
  parallax,
  children,
}: Props) {
  const asset = getMedia(mediaKey);
  const backdrop = {
    backgroundColor: asset.base,
    backgroundImage: asset.gradient.join(", "),
  };

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {asset.video ? (
        <div className="absolute inset-0" style={backdrop}>
          <video
            className={`absolute inset-0 h-full w-full object-cover motion-reduce:hidden ${kenBurns ? "animate-kenburns" : ""}`}
            style={{ objectPosition: asset.position }}
            src={asset.video}
            poster={asset.photo}
            preload="metadata"
            autoPlay
            muted
            loop
            playsInline
          />
        </div>
      ) : asset.photo ? (
        <div className="absolute inset-0" style={backdrop} data-parallax={parallax}>
          {/* Optimised by next/image: AVIF/WebP at the width the screen needs, loaded as the panel comes near. */}
          <Image
            src={asset.photo}
            alt=""
            fill
            sizes={sizes}
            className={`object-cover ${kenBurns ? "animate-kenburns" : ""}`}
            style={{ objectPosition: asset.position }}
          />
        </div>
      ) : (
        <div
          className={`absolute inset-0 flex items-center justify-center ${kenBurns ? "animate-kenburns" : ""}`}
          style={backdrop}
        >
          {asset.scene && <Scene variant={asset.scene} />}
        </div>
      )}
      {grain && <div className="grain-overlay" />}
      {vignette && <div className="vignette" />}
      {children}
    </div>
  );
}
