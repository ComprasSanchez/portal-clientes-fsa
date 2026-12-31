"use client";

import type { FormikProps } from "formik";
import { Calendar, Clock, Info, Plus } from "lucide-react";
import {
  PopoverContent,
  PopoverDialog,
  PopoverRoot,
  PopoverTrigger,
} from "@heroui/react";
import { PortalDatePicker } from "@/components/molecules/expedientes/PortalDatePicker";
import { SucursalPickerField } from "@/components/molecules/expedientes/SucursalPickerField";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import type { PortalPerfilDomicilio } from "@/types/portal-profile";
import type { PortalSucursalOption } from "@/types/portal-sucursales";
import {
  DELIVERY_OPTIONS,
  getDomicilioLabel,
  getDomicilioValue,
} from "../../../../helpers/expedientes-management.helpers";
import type { CreateFormValues } from "./CrearPedidoView";

interface InfoTooltipProps {
  label: string;
}

const InfoTooltip = ({ label }: InfoTooltipProps) => (
  <PopoverRoot>
    <PopoverTrigger className="inline-flex items-center rounded-full p-0 align-middle text-[#8f7fa0] hover:text-(--tone-primary)">
      <Info size={14} />
    </PopoverTrigger>
    <PopoverContent placement="top" className="max-w-[290px]">
      <PopoverDialog className="text-[15px] leading-snug text-(--tone-text) outline-none">
        {label}
      </PopoverDialog>
    </PopoverContent>
  </PopoverRoot>
);

// Sin la opción vacía "Seleccioná una forma de entrega" (acá se elige tocando).
const MEDIO_ENTREGA_OPTIONS = DELIVERY_OPTIONS.filter((option) => option.value).map(
  (option) => ({ value: option.value as string, label: option.label as string }),
);

const STEP2_FIELDS = [
  "fechaContactoDeseada",
  "medioEntrega",
  "domicilioEntregaId",
  "sucursalEntregaId",
] as const;

interface CrearPedidoStep2EntregaProps {
  formik: FormikProps<CreateFormValues>;
  domicilios: PortalPerfilDomicilio[];
  selectedSucursal: PortalSucursalOption | null;
  onSelectSucursal: (sucursal: PortalSucursalOption | null) => void;
  /** Si viene, muestra un botón para cargar un domicilio nuevo sin salir del paso. */
  onAddDomicilio?: () => void;
  onBack?: () => void;
  onContinue?: () => void;
  /** Oculta el campo "Inicio del ciclo" — se usa cuando ese valor queda fijo en el día de hoy. */
  hideInicioCiclo?: boolean;
}

export function CrearPedidoStep2Entrega({
  formik,
  domicilios,
  selectedSucursal,
  onSelectSucursal,
  onAddDomicilio,
  onBack,
  onContinue,
  hideInicioCiclo = false,
}: CrearPedidoStep2EntregaProps) {
  const handleMedioEntregaChange = (value: string) => {
    formik.setValues({
      ...formik.values,
      medioEntrega: value,
      domicilioEntregaId: value === "ENVIO_DOMICILIO" ? formik.values.domicilioEntregaId : "",
      sucursalEntregaId: value === "RETIRA_SUCURSAL" ? formik.values.sucursalEntregaId : "",
    });
  };

  const handleContinue = async () => {
    const touched = Object.fromEntries(STEP2_FIELDS.map((field) => [field, true]));
    formik.setTouched({ ...formik.touched, ...touched }, false);
    const errors = await formik.validateForm();
    const hasStepError = STEP2_FIELDS.some(
      (field) => Boolean((errors as Record<string, unknown>)[field]),
    );
    if (!hasStepError) {
      onContinue?.();
    }
  };

  const showError = (field: (typeof STEP2_FIELDS)[number]) =>
    formik.touched[field] && formik.errors[field] ? (
      <p className="text-xs font-medium text-[#b03c55]">{formik.errors[field] as string}</p>
    ) : null;

  return (
    <div className="space-y-6">
      <p className="text-sm text-(--tone-muted)">
        Decinos cuándo lo necesitás y cómo preferís recibirlo.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {!hideInicioCiclo && (
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-1.5 text-sm font-medium text-(--tone-text)">
              Inicio del ciclo
              <InfoTooltip label="Es la fecha en la que arranca el seguimiento de este pedido. A partir de acá calculamos cuándo te vamos a contactar y cuándo debería llegarte la próxima entrega." />
            </div>
            <PortalDatePicker
              value={formik.values.fechaInicioCicloBase}
              onChange={(value) => formik.setFieldValue("fechaInicioCicloBase", value)}
            />
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-(--tone-text)">
            ¿Qué día querés que te contactemos?
            <InfoTooltip label="Te vamos a llamar este día para confirmar tus datos y coordinar cuándo y cómo te llega el pedido." />
          </div>
          <PortalDatePicker
            value={formik.values.fechaContactoDeseada}
            onChange={(value) => formik.setFieldValue("fechaContactoDeseada", value)}
            onBlur={() => formik.setFieldTouched("fechaContactoDeseada", true)}
            disableBeforeToday
          />
          {showError("fechaContactoDeseada")}
        </div>

        <div className="md:col-span-2">
          <span className="text-sm font-medium text-(--tone-text)">
            ¿Cómo querés recibir tu pedido?
          </span>
          <div className="mt-2">
            <SegmentedControl
              tone="cora"
              ariaLabel="Forma de entrega"
              options={MEDIO_ENTREGA_OPTIONS}
              value={formik.values.medioEntrega}
              onChange={handleMedioEntregaChange}
            />
          </div>
          {showError("medioEntrega")}
        </div>

        {formik.values.medioEntrega === "ENVIO_DOMICILIO" ? (
          <div className="flex flex-col gap-2 md:col-span-2">
            <label
              htmlFor="crear-pedido-domicilio"
              className="text-sm font-medium text-(--tone-text)"
            >
              Domicilio de entrega
            </label>
            {domicilios.length > 0 ? (
              <select
                id="crear-pedido-domicilio"
                name="domicilioEntregaId"
                className="rounded-2xl border border-(--tone-border) px-4 py-3 text-sm outline-none transition focus:border-(--tone-primary)"
                value={formik.values.domicilioEntregaId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="">Seleccioná un domicilio</option>
                {domicilios.map((domicilio) => (
                  <option key={getDomicilioValue(domicilio)} value={domicilio.id ?? ""}>
                    {getDomicilioLabel(domicilio)}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-(--tone-muted)">
                Todavía no tenés domicilios cargados.
              </p>
            )}
            {showError("domicilioEntregaId")}
            {onAddDomicilio ? (
              <button
                type="button"
                onClick={onAddDomicilio}
                className="inline-flex items-center gap-1.5 self-start rounded-2xl border border-(--tone-border) px-4 py-2 text-sm font-semibold text-(--tone-primary) transition hover:border-(--tone-border-hover) hover:bg-[#f7f1fd]"
              >
                <Plus size={16} />
                Añadir un domicilio nuevo
              </button>
            ) : null}
          </div>
        ) : null}

        {formik.values.medioEntrega === "RETIRA_SUCURSAL" ? (
          <div className="flex flex-col gap-2 md:col-span-2">
            <label
              htmlFor="crear-pedido-sucursal"
              className="text-sm font-medium text-(--tone-text)"
            >
              Sucursal de retiro
            </label>
            <SucursalPickerField
              inputId="crear-pedido-sucursal"
              value={formik.values.sucursalEntregaId}
              initialSucursal={selectedSucursal}
              onChange={(sucursalId, sucursal) => {
                formik.setFieldValue("sucursalEntregaId", sucursalId);
                onSelectSucursal(sucursal);
              }}
            />
            {showError("sucursalEntregaId")}
          </div>
        ) : null}
      </div>

      {(onBack || onContinue) && (
        <div className="flex justify-between">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center rounded-2xl border border-(--tone-border) px-5 py-3 text-sm font-semibold text-(--tone-text) transition hover:border-(--tone-border-hover)"
            >
              Atrás
            </button>
          ) : (
            <span />
          )}
          {onContinue && (
            <button
              type="button"
              onClick={() => void handleContinue()}
              className="inline-flex items-center justify-center rounded-2xl bg-(--tone-primary) px-5 py-3 text-sm font-semibold text-white transition hover:bg-(--tone-primary-hover)"
            >
              Continuar
            </button>
          )}
        </div>
      )}
    </div>
  );
}