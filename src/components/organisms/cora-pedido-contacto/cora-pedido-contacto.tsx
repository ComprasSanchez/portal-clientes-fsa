"use client";

import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import { PortalDatePicker } from "@/components/molecules/expedientes/PortalDatePicker";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import { hoyIso, textoContacto, type ContactoElegible } from "@/lib/cora-nuevo-pedido";
import styles from "./cora-pedido-contacto.module.scss";

type CoraPedidoContactoProps = {
  dia: string;
  onDia: (dia: string) => void;
  contactos: ContactoElegible[];
  contactoId: string;
  onContacto: (id: string) => void;
  onIrAPerfil: () => void;
};

/** Qué día y a dónde le escribimos para coordinar el pedido. */
export default function CoraPedidoContacto({
  dia,
  onDia,
  contactos,
  contactoId,
  onContacto,
  onIrAPerfil,
}: CoraPedidoContactoProps) {
  return (
    <Card tone="cora">
      <div className={styles.contenido}>
        <h2 className={styles.subtitulo}>¿Qué día te escribo para coordinar?</h2>
        <PortalDatePicker
          value={dia}
          onChange={onDia}
          minValue={hoyIso()}
          placeholder="Elegí el día"
          aria-label="Qué día te escribo"
        />

        <h2 className={styles.subtitulo}>¿A dónde te escribo?</h2>
        {contactos.length > 1 ? (
          <SegmentedControl
            variant="pills"
            tone="cora"
            ariaLabel="A dónde te escribo"
            options={contactos.map((c) => ({ value: c.id, label: textoContacto(c) }))}
            value={contactoId}
            onChange={onContacto}
          />
        ) : contactos.length === 1 ? (
          <p className={styles.texto}>{textoContacto(contactos[0])}</p>
        ) : (
          <>
            <Alert color="warning">
              Para hacer el pedido necesitás un celular confirmado. Podés agregarlo y confirmarlo
              desde Mi perfil.
            </Alert>
            <PortalButton tone="cora" size="sm" variant="secondary" onClick={onIrAPerfil}>
              Ir a Mi perfil
            </PortalButton>
          </>
        )}
      </div>
    </Card>
  );
}
