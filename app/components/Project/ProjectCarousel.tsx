"use client";

import { useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import styles from "./ProjectCarousel.module.css";
import ProjectGallery from "./ProjectGallery";
import type { ProjectImage } from "./Project";

type ProjectCarouselProps = {
  images: ProjectImage[];
};

const DRAG_THRESHOLD = 5;

export default function ProjectCarousel({ images }: ProjectCarouselProps) {
  const [emblaRef] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  });
  const [settled, setSettled] = useState<Set<string>>(() => new Set());
  const allLoaded = images.every((image) => settled.has(image.src));
  const markSettled = (src: string) =>
    setSettled((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
    dragged.current = false;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current) return;
    const dx = Math.abs(event.clientX - pointerStart.current.x);
    const dy = Math.abs(event.clientY - pointerStart.current.y);
    if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
      dragged.current = true;
    }
  };

  const handleImageClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    index: number,
  ) => {
    event.preventDefault();
    if (!dragged.current) setGalleryIndex(index);
  };

  const first = images[0];
  const firstRatio =
    first?.width && first.height ? first.width / first.height : undefined;

  return (
    <div className={styles.carousel}>
      <div
        className={styles.viewport}
        ref={emblaRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <div
          className={styles.container}
          style={{ "--first-ratio": firstRatio } as React.CSSProperties}
        >
          {images.map((image, index) => {
            const hasSize = image.width && image.height;
            const aspectRatio = hasSize
              ? `${image.width} / ${image.height}`
              : undefined;
            const ratio = hasSize ? image.width! / image.height! : undefined;
            return (
              <div key={index} className={styles.slide}>
                <p className={styles.caption}>
                  <span className={styles.figure_label}>Fig {index + 1}.</span>{" "}
                  {image.alt}
                </p>
                <a
                  href={image.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.image_wrapper} ${allLoaded ? styles.image_wrapper_loaded : ""}`}
                  style={{ aspectRatio, "--ratio": ratio } as React.CSSProperties}
                  onClick={(event) => handleImageClick(event, index)}
                >
                  <img
                    className={`${styles.image} ${allLoaded ? styles.image_loaded : ""}`}
                    src={image.src}
                    alt={image.alt}
                    draggable={false}
                    ref={(el) => {
                      if (el && el.complete && !settled.has(image.src)) {
                        markSettled(image.src);
                      }
                    }}
                    onLoad={() => markSettled(image.src)}
                    onError={() => markSettled(image.src)}
                  />
                </a>
              </div>
            );
          })}
          {/* Embla's scroll range spans first to last snap, so a lone slide
              wider than the viewport can't scroll without a second snap */}
          {images.length === 1 && <div className={styles.spacer} aria-hidden />}
        </div>
      </div>
      {galleryIndex !== null && (
        <ProjectGallery
          images={images}
          index={galleryIndex}
          onIndexChange={setGalleryIndex}
          onClose={() => setGalleryIndex(null)}
        />
      )}
    </div>
  );
}
