"use client";

import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import CarritoProducto from "@/components/molecules/cora/carrito-producto/carrito-producto";
import FrecuenciaSelect from "@/components/molecules/cora/frecuencia-select/frecuencia-select";
import type { ProductoElegido } from "@/lib/cora-nuevo-pedido";
import styles from "./cora-carrito.module.scss";

type CoraCarritoProps = {
  open: boolean;
  onClose: () => void;
  productos: ProductoElegido[];
  total?: { titulo: string; valor: string };
  onCambiar: (id: string, cambio: Partial<ProductoElegido>) => void;
  onQuitar: (id: string) => void;
  /** Qué falta para poder seguir. */
  falta: string | null;
  onContinuar: () => void;
};

/** El carrito de Nuevo pedido en celular: cantidades, frecuencia y total. */
export default function CoraCarrito({
  open,
  onClose,
  productos,
  total,
  onCambiar,
  onQuitar,
  falta,
  onContinuar,
}: CoraCarritoProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={`Tu pedido (${productos.length})`}
      tone="cora"
      footer={
        <div className={styles.pie}>
          {total ? (
            <p className={styles.total}>
              <span>{total.titulo}</span>
              <strong>{total.valor}</strong>
            </p>
          ) : null}
          {falta ? <Alert color="warning">{falta}</Alert> : null}
          <PortalButton tone="cora" size="sm" disabled={Boolean(falta)} onClick={onContinuar}>
            Continuar
          </PortalButton>
        </div>
      }
    >
      <ul>
        {productos.map((p) => (
          <CarritoProducto
            key={p.id}
            nombre={p.nombre}
            laboratorio={p.laboratorio}
            cantidad={p.cantidad}
            precio={p.precio}
            precioBase={p.precioBase}
            descuentoPct={p.descuentoPct}
            onCantidad={(cantidad) => onCambiar(p.id, { cantidad })}
            onQuitar={() => onQuitar(p.id)}
          >
            <FrecuenciaSelect
              corto
              producto={p.nombre}
              dias={p.periodoDias}
              onChange={(periodoDias) => onCambiar(p.id, { periodoDias })}
            />
          </CarritoProducto>
        ))}
      </ul>
    </BottomSheet>
  );
}
