"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import { SucursalPickerField } from "@/components/molecules/expedientes/SucursalPickerField";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import { DomicilioFormModal } from "@/components/organisms/profile/DomicilioFormModal";
import { getDomicilioLabel } from "@/helpers/expedientes-management.helpers";
import type { EntregaElegida } from "@/lib/cora-pedido-mensual";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import styles from "./cora-pedido-entrega.module.scss";

type CoraPedidoEntregaProps = {
  entrega: EntregaElegida;
  onChange: (entrega: EntregaElegida) => void;
  /** Lo que ya tenía el pedido, para volver al cambiar de opción. */
  sucursalGuardada: string;
  domicilioGuardado: string;
  soloLectura: boolean;
};

/** Cómo recibe el pedido: retiro en sucursal o envío a un domicilio. */
export default function CoraPedidoEntrega({
  entrega,
  onChange,
  sucursalGuardada,
  domicilioGuardado,
  soloLectura,
}: CoraPedidoEntregaProps) {
  const { perfil, refresh } = usePortalPerfilContext();
  const [sumando, setSumando] = useState(false);
  const domicilios = (perfil?.domicilios ?? []).filter((d) => d.id);
  const domicilio =
    entrega.retiro ? null : domicilios.find((d) => d.id === entrega.domicilioId);

  const cambiarMedio = (medio: "retiro" | "envio") => {
    if (medio === "retiro") return onChange({ retiro: true, sucursalId: sucursalGuardada });
    const principal = domicilios.find((d) => d.principal) ?? domicilios[0];
    onChange({ retiro: false, domicilioId: domicilioGuardado || principal?.id || "" });
  };

  const domicilioCreado = async () => {
    const previos = new Set(domicilios.map((d) => d.id));
    const actualizado = await refresh();
    const nuevo = (actualizado?.domicilios ?? []).find((d) => d.id && !previos.has(d.id));
    if (nuevo?.id) onChange({ retiro: false, domicilioId: nuevo.id });
    setSumando(false);
  };

  return (
    <Card tone="cora">
      <div className={styles.contenido}>
        <h2 className={styles.subtitulo}>Cómo lo recibís</h2>
        {soloLectura ? (
          <p className={styles.texto}>
            {entrega.retiro
              ? "Retiro en sucursal"
              : `Envío a ${domicilio ? getDomicilioLabel(domicilio) : "tu domicilio"}`}
          </p>
        ) : (
          <>
            <SegmentedControl
              tone="cora"
              ariaLabel="Forma de entrega"
              value={entrega.retiro ? "retiro" : "envio"}
              onChange={cambiarMedio}
              options={[
                { value: "retiro", label: "Retiro en sucursal" },
                { value: "envio", label: "Envío a domicilio" },
              ]}
            />
            {entrega.retiro ? (
              <>
                <label htmlFor="entrega-sucursal" className={styles.texto}>
                  ¿En qué sucursal?
                </label>
                <SucursalPickerField
                  inputId="entrega-sucursal"
                  value={entrega.sucursalId}
                  onChange={(sucursalId) => onChange({ retiro: true, sucursalId })}
                />
              </>
            ) : (
              <>
                <label htmlFor="entrega-domicilio" className={styles.texto}>
                  ¿A qué domicilio?
                </label>
                {domicilios.length > 0 ? (
                  <select
                    id="entrega-domicilio"
                    className={styles.select}
                    value={entrega.domicilioId}
                    onChange={(event) =>
                      onChange({ retiro: false, domicilioId: event.target.value })
                    }
                  >
                    <option value="">Elegí un domicilio</option>
                    {domicilios.map((d) => (
                      <option key={d.id} value={d.id ?? ""}>
                        {getDomicilioLabel(d)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className={styles.texto}>Todavía no tenés domicilios cargados.</p>
                )}
                <PortalButton
                  tone="cora"
                  size="sm"
                  variant="secondary"
                  icon={<Plus size={16} />}
                  onClick={() => setSumando(true)}
                >
                  Sumar un domicilio
                </PortalButton>
              </>
            )}
          </>
        )}
        <p className={styles.texto}>
          El precio final se calcula con tu cobertura y te lo confirmamos al coordinar.
        </p>
      </div>
      {sumando ? (
        <DomicilioFormModal
          variant="cora"
          onClose={() => setSumando(false)}
          onCreated={domicilioCreado}
        />
      ) : null}
    </Card>
  );
}
