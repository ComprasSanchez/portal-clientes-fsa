"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useGlobalToast } from "@/components/ui/global-toast";
import type {
  PortalProductoOption,
  PortalProductosResponse,
} from "@/types/portal-productos";
import CantidadStepper from "@/components/atoms/cantidad-stepper/cantidad-stepper";
import PriceTag from "@/components/atoms/price-tag/price-tag";
import Pagination from "@/components/molecules/pagination/pagination";
import SearchInput from "@/components/molecules/search-input/search-input";
import { MERCADOPAGO_PAGO_ENABLED } from "@/lib/feature-flags";

const PAGE_SIZE = 5;
const SEARCH_AUTOCOMPLETE_MIN_CHARS = 3;
const SEARCH_AUTOCOMPLETE_DEBOUNCE_MS = 400;

const normalizeProductResult = (
  value: Record<string, unknown>,
): PortalProductoOption => ({
  id: String(value.id ?? value.productoIdOrSkuExt ?? ""),
  nombre: String(value.nombre ?? value.productoNombre ?? "Producto sin nombre"),
  laboratorio: String(value.lab ?? value.marcaNombre ?? "Laboratorio sin dato"),
  presentacion:
    typeof value.presentacion === "string" ? value.presentacion : undefined,
  precio:
    MERCADOPAGO_PAGO_ENABLED && typeof value.precio === "number"
      ? value.precio
      : null,
  precioBase:
    MERCADOPAGO_PAGO_ENABLED && typeof value.precioBase === "number"
      ? value.precioBase
      : null,
  descuentoPct:
    MERCADOPAGO_PAGO_ENABLED && typeof value.descuentoPct === "number"
      ? value.descuentoPct
      : undefined,
});

interface ProductSearchFieldProps {
  onAdd: (product: PortalProductoOption) => void;
  /** Productos que ya están en el pedido y no se ofrecen al buscar. */
  excluidos?: string[];
  /** Con valor, los ya sumados se siguen viendo y se les cambia la cantidad acá (0 = quitar). */
  carrito?: {
    cantidades: Record<string, number>;
    onCantidad: (id: string, cantidad: number) => void;
  };
}

export function ProductSearchField({
  onAdd,
  excluidos = [],
  carrito,
}: ProductSearchFieldProps) {
  const { pushToast } = useGlobalToast();
  const [productQuery, setProductQuery] = useState("");
  const [committedQuery, setCommittedQuery] = useState("");
  const [productResults, setProductResults] = useState<PortalProductoOption[]>(
    [],
  );
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const requestIdRef = useRef(0);

  const runSearch = async (term: string, targetPage: number) => {
    const requestId = ++requestIdRef.current;

    if (!term) {
      setHasSearched(true);
      setProductResults([]);
      setTotalPages(null);
      setTotalCount(null);
      return;
    }

    try {
      setIsSearching(true);
      setHasSearched(true);
      const params = new URLSearchParams({
        busqueda: term,
        paginanro: String(targetPage),
        paginacant: String(PAGE_SIZE),
      });
      const response = await fetch(
        `/api/portal/me/productos?${params.toString()}`,
        {
          cache: "no-store",
        },
      );

      const data = (await response.json().catch(() => null)) as
        | PortalProductosResponse
        | {
            error?: string;
            message?: string;
          }
        | null;

      if (!response.ok) {
        throw new Error(
          (data && "message" in data && data.message) ||
            (data && "error" in data && data.error) ||
            "No pudimos buscar productos.",
        );
      }

      if (requestIdRef.current !== requestId) {
        return;
      }

      const responsePayload =
        data && "data" in data ? (data as PortalProductosResponse) : null;

      const rawList = Array.isArray(responsePayload?.data)
        ? responsePayload.data
        : responsePayload?.data
          ? [responsePayload.data]
          : [];

      const normalized = rawList
        .filter((item: unknown): item is Record<string, unknown> =>
          Boolean(item && typeof item === "object"),
        )
        .map(normalizeProductResult)
        .filter((item: PortalProductoOption) => item.id.trim().length > 0);

      const meta = responsePayload?.meta;

      setProductResults(normalized);
      setCommittedQuery(term);
      setPage(targetPage);
      setHasSearched(true);
      setTotalCount(typeof meta?.total === "number" ? meta.total : null);
      setTotalPages(
        typeof meta?.totpaginas === "number"
          ? meta.totpaginas
          : typeof meta?.total === "number"
            ? Math.max(1, Math.ceil(meta.total / PAGE_SIZE))
            : normalized.length < PAGE_SIZE
              ? targetPage
              : null,
      );
    } catch (searchError) {
      if (requestIdRef.current !== requestId) {
        return;
      }

      setProductResults([]);
      setHasSearched(true);
      setTotalPages(null);
      setTotalCount(null);
      pushToast({
        title: "No pudimos buscar productos",
        description:
          searchError instanceof Error
            ? searchError.message
            : "Ocurrió un error inesperado.",
        variant: "error",
      });
    } finally {
      if (requestIdRef.current === requestId) {
        setIsSearching(false);
      }
    }
  };

  const handleSearchClick = () => {
    void runSearch(productQuery.trim(), 1);
  };

  // Autocompletado: busca sola mientras se tipea, con debounce y un mínimo
  // de caracteres para no disparar una request por cada tecla.
  useEffect(() => {
    const trimmed = productQuery.trim();

    if (trimmed.length === 0) {
      requestIdRef.current += 1;
      setIsSearching(false);
      setHasSearched(false);
      setProductResults([]);
      setCommittedQuery("");
      setPage(1);
      setTotalPages(null);
      setTotalCount(null);
      return;
    }

    if (trimmed.length < SEARCH_AUTOCOMPLETE_MIN_CHARS) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void runSearch(trimmed, 1);
    }, SEARCH_AUTOCOMPLETE_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productQuery]);

  const handleClearSearch = () => {
    requestIdRef.current += 1;
    setIsSearching(false);
    setProductQuery("");
    setCommittedQuery("");
    setProductResults([]);
    setHasSearched(false);
    setPage(1);
    setTotalPages(null);
    setTotalCount(null);
  };

  // Sin total conocido: si la página vino llena, se asume que hay una más.
  const knownTotalPages =
    totalPages ?? page + (productResults.length === PAGE_SIZE ? 1 : 0);

  const addableResults = productResults.filter(
    (product) => carrito || !excluidos.includes(product.id),
  );

  return (
    <div className="text-sm text-(--tone-muted) sm:rounded-2xl sm:border sm:border-dashed sm:border-(--tone-border) sm:bg-[#faf8fd] sm:p-4 md:col-span-2">
      <div className="flex flex-col gap-4">
        <p>Buscador de productos</p>
        <SearchInput
          tone="cora"
          leading="none"
          value={productQuery}
          onChange={setProductQuery}
          onClear={handleClearSearch}
          onSubmit={handleSearchClick}
          showSubmitButton
          loading={isSearching}
          placeholder="Buscá productos para sumar al pedido"
        />

        {hasSearched ? (
          <div>
            {isSearching ? (
              <div className="flex items-center gap-2 rounded-2xl border border-[#e9e1f6] bg-white p-4 text-sm text-[#6c48b4]">
                <Loader2 size={16} className="animate-spin" />
                Buscando productos...
              </div>
            ) : productResults.length === 0 ? (
              <p className="text-sm text-(--tone-muted)">
                No encontramos productos para esa búsqueda.
              </p>
            ) : (
              <>
                {addableResults.length === 0 ? (
                  <p className="text-sm text-(--tone-muted)">
                    Ya agregaste todos los productos de esta página.
                  </p>
                ) : (
                  <div className="grid gap-3">
                    {addableResults.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#e9e1f6] bg-white p-4"
                      >
                        <div>
                          <p className="font-semibold text-(--tone-text)">
                            {product.nombre}
                          </p>
                          <p className="text-xs text-(--tone-muted)">
                            {product.laboratorio}
                            {product.presentacion
                              ? ` · ${product.presentacion}`
                              : ""}
                          </p>
                          <PriceTag
                            precio={product.precio}
                            precioBase={product.precioBase}
                            descuentoPct={product.descuentoPct}
                          />
                        </div>
                        {carrito?.cantidades[product.id] ? (
                          <CantidadStepper
                            producto={product.nombre}
                            cantidad={carrito.cantidades[product.id]}
                            onChange={(cantidad) =>
                              carrito.onCantidad(product.id, cantidad)
                            }
                            onQuitar={() => carrito.onCantidad(product.id, 0)}
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAdd(product)}
                            className="rounded-xl bg-(--tone-primary) px-3 py-2 text-xs font-semibold text-white transition hover:bg-(--tone-primary-hover)"
                          >
                            Agregar
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* La búsqueda pagina desde 1; Pagination desde 0. */}
                <Pagination
                  className="mt-3 border-t border-[#eee6fb] pt-3"
                  tone="cora"
                  page={page - 1}
                  totalPages={knownTotalPages}
                  onChange={(next) => void runSearch(committedQuery, next + 1)}
                  disabled={isSearching}
                  summary={totalCount != null ? `${totalCount} resultados` : undefined}
                />
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
