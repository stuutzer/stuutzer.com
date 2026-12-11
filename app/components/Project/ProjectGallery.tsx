"use client";

import { useEffect, useState } from "react";
import styles from "./ProjectGallery.module.css";
import carouselStyles from "./ProjectCarousel.module.css";
import type { ProjectImage } from "./Project";

type ProjectGalleryProps = {
  images: ProjectImage[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

// object-fit: contain letterboxes the image, so its empty bands count as background
function isOnRenderedImage(img: HTMLImageElement, x: number, y: number) {
  const box = img.getBoundingClientRect();
  if (!img.naturalWidth || !img.naturalHeight) return true;
  const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
  const width = img.naturalWidth * scale;
  const height = img.naturalHeight * scale;
  const left = box.left + (box.width - width) / 2;
  const top = box.top + (box.height - height) / 2;
  return x >= left && x <= left + width && y >= top && y <= top + height;
}

export default function ProjectGallery({
  images,
  index,
  onIndexChange,
  onClose,
}: ProjectGalleryProps) {
  const [exitPrimed, setExitPrimed] = useState(false);

  const goTo = (nextIndex: number) => {
    setExitPrimed(false);
    onIndexChange(nextIndex);
  };
  const prev = () => goTo((index - 1 + images.length) % images.length);
  const next = () => goTo((index + 1) % images.length);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest("button")) return;
    if (
      target instanceof HTMLImageElement &&
      isOnRenderedImage(target, event.clientX, event.clientY)
    ) {
      setExitPrimed(false);
      return;
    }
    if (exitPrimed) onClose();
    else setExitPrimed(true);
  };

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

  return (
    <div
      className={styles.gallery}
      role="dialog"
      aria-modal="true"
      onClick={handleClick}
    >
      <img className={styles.image} src={image.src} alt={image.alt} />
      {exitPrimed && (
        <p className={styles.exit_prompt} role="status" aria-label="Click again to exit">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} aria-hidden="true">CLICK AGAIN TO EXIT</span>
          ))}
        </p>
      )}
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
