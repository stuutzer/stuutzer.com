"use client";

import { useEffect, useState } from "react";
import styles from "./ProjectGallery.module.css";
import carouselStyles from "./ProjectCarousel.module.css";
import AltFill from "./AltFill";
import type { ProjectImage } from "./Project";

type ProjectGalleryProps = {
  images: ProjectImage[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

export default function ProjectGallery({
  images,
  index,
  onIndexChange,
  onClose,
}: ProjectGalleryProps) {
  const prev = () => onIndexChange((index - 1 + images.length) % images.length);
  const next = () => onIndexChange((index + 1) % images.length);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    document.body.dataset.galleryOpen = "";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      delete document.body.dataset.galleryOpen;
    };
  });

  const image = images[index];
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loaded = loadedSrc === image.src;

  return (
    <div className={styles.gallery} role="dialog" aria-modal="true">
      <div className={styles.frame}>
        {!loaded && <AltFill text={image.alt} />}
        <img
          key={image.src}
          className={`${styles.image} ${loaded ? "" : styles.image_pending}`}
          src={image.src}
          alt={image.alt}
          ref={(el) => {
            if (el && el.complete && el.naturalWidth > 0) setLoadedSrc(image.src);
          }}
          onLoad={() => setLoadedSrc(image.src)}
        />
      </div>
      <div className={styles.sidebar}>
        <button
          type="button"
          className={`${styles.nav} ${styles.close}`}
          onClick={onClose}
          aria-label="Close"
        >
          X
        </button>
        <p className={`${carouselStyles.caption} ${styles.caption}`}>
          <span className={carouselStyles.figure_label}>Fig {index + 1}.</span>{" "}
          {image.alt}
        </p>
        <div className={styles.pager}>
          <button type="button" className={styles.nav} onClick={prev}>
            Previous
          </button>
          <button type="button" className={styles.nav} onClick={next}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
