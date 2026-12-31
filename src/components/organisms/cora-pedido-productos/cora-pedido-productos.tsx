"use client";

import type { ReactNode } from "react";
import PriceTag from "@/components/atoms/price-tag/price-tag";
import Card from "@/components/atoms/card/card";
import ProductoMes from "@/components/molecules/cora/producto-mes/producto-mes";
import { ProductSearchField } from "@/components/molecules/expedientes/ProductSearchField";
import type { PortalProductoOption } from "@/types/portal-productos";
import styles from "./cora-pedido-productos.module.scss";

export type ProductoEnPantalla = {
  id: string;
  nombre: string;
  detalle: string | null;
  cantidad: number;
  pagado?: boolean;
  precio?: number | null;
  precioBase?: number | null;
  descuentoPct?: number;
  /** Debajo del nombre (ej. cada cuánto lo necesita). */
  extra?: ReactNode;
};

type CoraPedidoProductosProps = {
  titulo?: string;
  textoVacio?: string;
  productos: ProductoEnPantalla[];
  onCantidad: (id: string, cantidad: number) => void;
  onQuitar: (id: string) => void;
  /** "Lo pediste antes": los que ya conocemos y no están en este pedido. */
  sugeridos: { id: string; nombre: string }[];
  onSugerido: (id: string) => void;
  onBuscado: (producto: PortalProductoOption) => void;
  /** Ids del catálogo que ya están en el pedido. */
  yaElegidos: string[];
  soloLectura: boolean;
  /** En celular los productos van en el carrito, no en esta lista. */
  conCarrito?: boolean;
};

/** Productos de un pedido: cambiar cantidades, quitar y sumar. */
export default function CoraPedidoProductos({
  titulo = "Qué incluye tu pedido",
  textoVacio = "Este pedido quedó vacío. Sumá algo abajo.",
  productos,
  onCantidad,
  onQuitar,
  sugeridos,
  onSugerido,
  onBuscado,
  yaElegidos,
  soloLectura,
  conCarrito = false,
}: CoraPedidoProductosProps) {
  return (
    <Card tone="cora">
      <h2 className={styles.subtitulo}>{titulo}</h2>
      {productos.length > 0 ? (
        <ul className={conCarrito ? styles.enCarrito : undefined}>
          {productos.map((p) => {
            const editable = !soloLectura && !p.pagado;
            return (
              <ProductoMes
                key={p.id}
                nombre={p.nombre}
                detalle={p.detalle}
                precio={
                  <>
                    {p.pagado ? null : (
                      <PriceTag
                        precio={p.precio}
                        precioBase={p.precioBase}
                        descuentoPct={p.descuentoPct}
                        cantidad={p.cantidad}
                      />
                    )}
                    {p.extra}
                  </>
                }
                cantidad={p.cantidad}
                onCantidad={editable ? (cantidad) => onCantidad(p.id, cantidad) : undefined}
                onQuitar={editable ? () => onQuitar(p.id) : undefined}
              />
            );
          })}
        </ul>
      ) : (
        <p className={styles.texto}>
          {soloLectura ? "Este mes no lleva productos." : textoVacio}
        </p>
      )}

      {!soloLectura ? (
        <div className={`${styles.sumar} ${conCarrito ? styles.sinLista : ""}`}>
          {sugeridos.length > 0 ? (
            <div>
              <p className={styles.texto}>Lo pediste antes:</p>
              <div className={styles.sugeridos}>
                {sugeridos.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={styles.sugerido}
                    aria-label={`Sumar ${s.nombre}`}
                    onClick={() => onSugerido(s.id)}
                  >
                    + {s.nombre}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <ProductSearchField
            excluidos={yaElegidos}
            onAdd={onBuscado}
            carrito={
              conCarrito
                ? {
                    cantidades: Object.fromEntries(productos.map((p) => [p.id, p.cantidad])),
                    onCantidad: (id, cantidad) =>
                      cantidad > 0 ? onCantidad(id, cantidad) : onQuitar(id),
                  }
                : undefined
            }
          />
        </div>
      ) : null}
    </Card>
  );
}
