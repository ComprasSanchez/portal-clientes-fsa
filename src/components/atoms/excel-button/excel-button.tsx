import { FileSpreadsheet } from "lucide-react";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./excel-button.module.scss";

type ExcelButtonProps = {
  onClick: () => void;
  /** Texto del tooltip (ej. "Descargar en Excel"). */
  title: string;
  disabled?: boolean;
  tone?: UiTone;
};

/** Enlace chico "Excel" con ícono, para bajar una tabla. */
export default function ExcelButton({ onClick, title, disabled = false, tone = "socios" }: ExcelButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.boton} ${toneClass(tone)}`}
      onClick={onClick}
      title={title}
      aria-label={title}
      disabled={disabled}
    >
      <FileSpreadsheet size={16} aria-hidden /> Excel
    </button>
  );
}
