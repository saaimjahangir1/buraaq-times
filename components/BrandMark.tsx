import Image from "next/image";

// Real aspect ratio (w/h) of the trimmed brand-mark asset. Keep in sync
// if the source file is ever re-exported.
const MARK_ASPECT = 423 / 125;

export default function BrandMark({
  className,
  width,
  height,
  idle = true,
  tone = "image",
}: {
  className?: string;
  width?: number;
  height?: number;
  idle?: boolean;
  /** "image" shows the file as it is. "ink" paints the logo in the current
      text colour (navy on light pages, white on dark), always crisp. */
  tone?: "image" | "ink";
}) {
  // Fixed-pixel mode: only height needs to be supplied — width is derived
  // from the real ratio so it can never crop or squash again.
  let sizeStyle: { width: number; height: number } | undefined;
  if (!className) {
    const h = height ?? 60;
    const w = width ?? Math.round(h * MARK_ASPECT);
    sizeStyle = { width: w, height: h };
  }

  if (tone === "ink") {
    return (
      <span
        role="img"
        aria-label="Buraaq Times"
        className={`relative inline-block shrink-0 ${idle ? "brand-mark-idle" : ""} ${className ?? ""}`}
        style={sizeStyle}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-current"
          style={{
            WebkitMaskImage: "url(/brand-mark-640.webp)",
            maskImage: "url(/brand-mark-640.webp)",
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "left center",
            maskPosition: "left center",
          }}
        />
      </span>
    );
  }

  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden ${idle ? "brand-mark-idle" : ""} ${className ?? ""}`}
      style={sizeStyle}
    >
      <Image src="/brand-mark.png" alt="Buraaq Times" fill sizes="240px" className="object-contain" priority />
    </span>
  );
}
