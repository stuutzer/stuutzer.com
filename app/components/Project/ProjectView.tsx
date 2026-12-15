import Project from "./Project";
import type { Project as ProjectData } from "@/lib/projects";
import styles from "./ProjectView.module.css";

export default function ProjectView({ project }: { project: ProjectData }) {
  return (
    <main className={`${styles.main} ${styles.fit}`}>
      <Project
        title={project.title}
        client={project.client}
        collaborators={project.collaborators}
        category={project.category}
        date={project.date}
        description={project.description}
        images={project.images.map((img) => ({
          src: img.src,
          alt: img.alt,
          width: img.width,
          height: img.height,
        }))}
      />
    </main>
  );
}
