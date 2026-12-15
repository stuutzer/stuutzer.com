"use client";

import { useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import styles from "./ProjectCarousel.module.css";
import ProjectGallery from "./ProjectGallery";
import type { ProjectImage } from "./Project";

type ProjectCarouselProps = {
  images: ProjectImage[];
};

const DRAG_THRESHOLD = 5;
const IMAGE_PARAM = "image";

// Filename without extension, so deeplinks survive reordering images
function imageId(src: string) {
  return src.slice(src.lastIndexOf("/") + 1).replace(/\.[^.]+$/, "");
}

function urlWithImage(id: string | null) {
  const url = new URL(window.location.href);
  if (id === null) url.searchParams.delete(IMAGE_PARAM);
  else url.searchParams.set(IMAGE_PARAM, id);
  return url.toString();
}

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
  // Whether opening the gallery added a history entry that closing should pop
  const pushedEntry = useRef(false);

  useEffect(() => {
    const syncFromUrl = () => {
      const id = new URLSearchParams(window.location.search).get(IMAGE_PARAM);
      const index = images.findIndex((image) => imageId(image.src) === id);
      if (index === -1) pushedEntry.current = false;
      setGalleryIndex(index === -1 ? null : index);
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [images]);

  const openGallery = (index: number) => {
    window.history.pushState(null, "", urlWithImage(imageId(images[index].src)));
    pushedEntry.current = true;
    setGalleryIndex(index);
  };

  const changeGalleryIndex = (index: number) => {
    window.history.replaceState(null, "", urlWithImage(imageId(images[index].src)));
    setGalleryIndex(index);
  };

  const closeGallery = () => {
    if (pushedEntry.current) {
      // popstate clears galleryIndex
      window.history.back();
      return;
    }
    window.history.replaceState(null, "", urlWithImage(null));
    setGalleryIndex(null);
  };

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
    if (!dragged.current) openGallery(index);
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
          onIndexChange={changeGalleryIndex}
          onClose={closeGallery}
        />
      )}
    </div>
  );
}
