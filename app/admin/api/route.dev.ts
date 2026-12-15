import { randomUUID } from "crypto";
import { existsSync } from "fs";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { slugify } from "@/lib/slug";

// Dev-only: writes straight into data/ and public/, never part of the export

const DATA_PATH = path.join(process.cwd(), "data", "projects.json");
const PUBLIC_DIR = path.join(process.cwd(), "public");

type StoredProject = {
  id: string;
  slug: string;
  href?: string;
  title: string;
  client: string | null;
  collaborators: string[];
  category: string;
  date: string;
  description: string;
  images: { src: string; alt: string; width: number | null; height: number | null }[];
};

export async function POST(request: Request) {
  const form = await request.formData();
  const meta = JSON.parse(String(form.get("meta")));

  const title = String(meta.title ?? "").trim();
  const slug = slugify(String(meta.slug || title));
  if (!title || !slug) {
    return Response.json({ error: "Title is required" }, { status: 400 });
  }

  const projects: StoredProject[] = JSON.parse(await readFile(DATA_PATH, "utf8"));
  const imageDir = path.join(PUBLIC_DIR, "projects", slug);
  if (projects.some((p) => p.slug === slug) || existsSync(imageDir)) {
    return Response.json({ error: `"${slug}" already exists` }, { status: 409 });
  }

  const files = form.getAll("images") as File[];
  const images: StoredProject["images"] = [];
  if (files.length) await mkdir(imageDir, { recursive: true });
  for (const [i, file] of files.entries()) {
    const name = `${String(i + 1).padStart(2, "0")}.webp`;
    await writeFile(path.join(imageDir, name), Buffer.from(await file.arrayBuffer()));
    const info = meta.images[i] ?? {};
    images.push({
      src: `/projects/${slug}/${name}`,
      alt: String(info.alt ?? ""),
      width: info.width ?? null,
      height: info.height ?? null,
    });
  }

  const client = String(meta.client ?? "").trim();
  projects.push({
    id: randomUUID(),
    slug,
    title,
    client: client || null,
    collaborators: String(meta.collaborators ?? "")
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean),
    category: String(meta.category ?? "").trim(),
    date: new Date(meta.date).toISOString(),
    description: String(meta.description ?? ""),
    images,
  });
  projects.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  await writeFile(DATA_PATH, JSON.stringify(projects, null, 2) + "\n");

  return Response.json({ slug });
}
