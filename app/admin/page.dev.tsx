"use client";

import { useState } from "react";
import data from "@/data/projects.json";
import { slugify } from "@/lib/slug";
import styles from "@/app/components/Project/ProjectView.module.css";
import adminStyles from "./page.module.css";

// Dev-only page (see pageExtensions in next.config.ts)

type DraftImage = {
  blob: Blob;
  url: string;
  alt: string;
  width: number;
  height: number;
};

const categories = [...new Set(data.map((p) => p.category))];

// Decode in the browser to get dimensions, re-encoding to webp unless it already is
async function toDraftImage(file: File): Promise<DraftImage> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  let blob: Blob = file;
  if (file.type !== "image/webp") {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
    blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Encode failed"))), "image/webp", 0.9),
    );
  }
  bitmap.close();
  return { blob, url: URL.createObjectURL(blob), alt: "", width, height };
}

export default function AdminPage() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [client, setClient] = useState("");
  const [collaborators, setCollaborators] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<DraftImage[]>([]);
  const [status, setStatus] = useState<{ error?: string; slug?: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const resolvedSlug = slug || slugify(title);

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const added = await Promise.all([...files].map(toDraftImage));
    setImages((prev) => [...prev, ...added]);
  };

  const updateImage = (index: number, alt: string) =>
    setImages((prev) => prev.map((img, i) => (i === index ? { ...img, alt } : img)));

  const moveImage = (index: number, delta: number) =>
    setImages((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const removeImage = (index: number) =>
    setImages((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    const form = new FormData();
    form.append(
      "meta",
      JSON.stringify({
        title,
        slug: resolvedSlug,
        client,
        collaborators,
        category,
        date,
        description,
        images: images.map(({ alt, width, height }) => ({ alt, width, height })),
      }),
    );
    images.forEach((img) => form.append("images", img.blob));
    try {
      const res = await fetch("/admin/api", { method: "POST", body: form });
      setStatus(await res.json());
    } catch (err) {
      setStatus({ error: String(err) });
    }
    setSaving(false);
  };

  return (
    <main className={styles.main}>
      <form className={adminStyles.form} onSubmit={handleSubmit}>
        <p>
          <label>
            Title <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
        </p>
        <p>
          <label>
            Slug{" "}
            <input
              value={slug}
              placeholder={slugify(title)}
              onChange={(e) => setSlug(e.target.value)}
            />
          </label>
        </p>
        <p>
          <label>
            Client <input value={client} onChange={(e) => setClient(e.target.value)} />
          </label>
        </p>
        <p>
          <label>
            Collaborators (comma separated){" "}
            <input value={collaborators} onChange={(e) => setCollaborators(e.target.value)} />
          </label>
        </p>
        <p>
          <label>
            Category{" "}
            <input
              list="admin-categories"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
          </label>
          <datalist id="admin-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </p>
        <p>
          <label>
            Date{" "}
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
        </p>
        <p>
          <label>
            Description
            <br />
            <textarea
              rows={8}
              cols={60}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        </p>
        <p>
          <label>
            Images{" "}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </p>

        <ol>
          {images.map((img, i) => (
            <li key={img.url}>
              <img src={img.url} alt="" width={150} />
              <br />
              {img.width}×{img.height}{" "}
              <input
                value={img.alt}
                placeholder="Caption / alt text"
                onChange={(e) => updateImage(i, e.target.value)}
              />{" "}
              <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0}>
                Up
              </button>{" "}
              <button
                type="button"
                onClick={() => moveImage(i, 1)}
                disabled={i === images.length - 1}
              >
                Down
              </button>{" "}
              <button type="button" onClick={() => removeImage(i)}>
                Remove
              </button>
            </li>
          ))}
        </ol>

        <p>
          <button type="submit" disabled={saving || !title}>
            {saving ? "Saving…" : `Save to /projects/${resolvedSlug}`}
          </button>
        </p>

        {status?.error && <p>{status.error}</p>}
        {status?.slug && (
          <p>
            Saved. <a href={`/projects/${status.slug}`}>View project</a>
          </p>
        )}
      </form>
    </main>
  );
}
