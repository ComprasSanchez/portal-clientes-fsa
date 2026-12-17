import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./breadcrumb.module.scss";

export type BreadcrumbItem = {
  label: string;
  /** Sin link, el ítem es solo texto (ej. una sección que no tiene página propia). */
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  tone?: UiTone;
};

/** "Sección › Subsección › Página": dónde está parado el usuario. El último ítem es la página actual. */
export default function Breadcrumb({ items, tone = "socios" }: BreadcrumbProps) {
  return (
    <nav aria-label="Ubicación" className={toneClass(tone)}>
      <ol className={styles.lista}>
        {items.map((item, index) => {
          const actual = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.item}>
              {index > 0 ? <ChevronRight size={14} className={styles.separador} aria-hidden="true" /> : null}
              {actual ? (
                <span className={styles.actual} aria-current="page">
                  {item.label}
                </span>
              ) : item.href ? (
                <Link href={item.href} scroll={false} className={styles.link}>
                  {item.label}
                </Link>
              ) : (
                <span>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
