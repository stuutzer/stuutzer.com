"use client";

import { useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import styles from "./ProjectCarousel.module.css";
import ProjectGallery from "./ProjectGallery";
import AltFill from "./AltFill";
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
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const markFailed = (src: string) => {
    markSettled(src);
    setFailed((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));
  };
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
            const showImage = allLoaded && !failed.has(image.src);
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
                  {!showImage && <AltFill text={image.alt} />}
                  <img
                    className={`${styles.image} ${showImage ? styles.image_loaded : ""}`}
                    src={image.src}
                    alt={image.alt}
                    draggable={false}
                    ref={(el) => {
                      if (el && el.complete && !settled.has(image.src)) {
                        if (el.naturalWidth === 0) markFailed(image.src);
                        else markSettled(image.src);
                      }
                    }}
                    onLoad={() => markSettled(image.src)}
                    onError={() => markFailed(image.src)}
                  />
                </a>
              </div>
            );
          })}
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
