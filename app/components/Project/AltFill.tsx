import styles from "./AltFill.module.css";

type AltFillProps = {
  text: string;
};

/* Box spans Times' cap height to descender at font-size 10, so the stretch fills edge to edge */
export default function AltFill({ text }: AltFillProps) {
  return (
    <svg
      className={styles.alt_fill}
      viewBox="0 0 100 8.8"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <text
        x="0"
        y="6.6"
        fontSize="10"
        textLength="100"
        lengthAdjust="spacingAndGlyphs"
      >
        {text}
      </text>
    </svg>
  );
}
