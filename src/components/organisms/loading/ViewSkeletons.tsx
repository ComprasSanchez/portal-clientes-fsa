import { Skeleton } from "@/components/ui/skeleton";

type ThemeVariant = "cora" | "socios";

const themeCardClass: Record<ThemeVariant, string> = {
  cora: "border-[#e7e2f0] bg-white shadow-[0_10px_35px_rgba(37,24,78,0.06)]",
  socios: "border-[#d5e4e8] bg-white shadow-[0_12px_32px_rgba(0,68,84,0.06)]",
};

const themeAccentClass: Record<ThemeVariant, string> = {
  cora: "bg-[#f7f1fd]",
  socios: "bg-[linear-gradient(135deg,#007c98_0%,#0e6277_100%)]",
};

type ContainerProps = {
  variant?: ThemeVariant;
  children: React.ReactNode;
};

const SkeletonCard = ({ variant = "cora", children }: ContainerProps) => (
  <article
    className={`rounded-3xl border p-6 ${themeCardClass[variant]}`}
    aria-hidden="true"
  >
    {children}
  </article>
);

export function ProfileViewSkeleton({
  variant = "cora",
}: {
  variant?: ThemeVariant;
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>

      <SkeletonCard variant={variant}>
        <div className="grid gap-6 xl:grid-cols-[8rem_1fr]">
          <div className="flex items-start gap-4">
            <Skeleton className="h-20 w-20 rounded-full" />
          </div>

          <div className="space-y-6">
            <Skeleton className="h-10 w-72 max-w-full" />

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <Skeleton className="h-7 w-48" />
                <div className="grid gap-4">
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                </div>
              </div>

              <div className="space-y-4">
                <Skeleton className="h-7 w-52" />
                <div className="grid gap-4">
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* <div className="my-6 h-px bg-[#efe9f6]" />

        <div
          className={`flex items-center justify-between gap-4 rounded-2xl p-5 ${themeAccentClass[variant]}`}
        >
          <div className="space-y-3 w-full max-w-md">
            <Skeleton
              className={`h-4 w-40 ${variant === "socios" ? "bg-white/20" : "bg-[#e3d8f6]"}`}
            />
            <Skeleton
              className={`h-8 w-64 max-w-full ${variant === "socios" ? "bg-white/25" : "bg-[#d7c2f5]"}`}
            />
            {variant === "socios" ? (
              <Skeleton className="h-10 w-44 bg-white/20" />
            ) : null}
          </div>
          <Skeleton
            className={`h-10 w-10 rounded-full ${variant === "socios" ? "bg-white/20" : "bg-[#dccbf5]"}`}
          />
        </div> */}
      </SkeletonCard>
    </section>
  );
}

export function TrackingViewSkeleton({
  variant = "cora",
}: {
  variant?: ThemeVariant;
}) {
  return (
    <section className="space-y-6" aria-hidden="true">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>

      <SkeletonCard variant={variant}>
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton className="h-8 w-32 rounded-full" />
            <Skeleton className="h-8 w-44 rounded-full" />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>

          <div className="space-y-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        </div>
      </SkeletonCard>
    </section>
  );
}

export function ExpedienteViewSkeleton({
  variant = "cora",
}: {
  variant?: ThemeVariant;
}) {
  return (
    <section className="space-y-6" aria-hidden="true">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SkeletonCard variant={variant}>
          <Skeleton className="h-4 w-28" />
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        </SkeletonCard>

        <SkeletonCard variant={variant}>
          <Skeleton className="h-4 w-32" />
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        </SkeletonCard>

        <SkeletonCard variant={variant}>
          <Skeleton className="h-4 w-36" />
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>

          <div className="mt-5 grid gap-3">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
          </div>
        </SkeletonCard>
      </div>

      <Skeleton className="h-11 w-40 rounded-xl" />
    </section>
  );
}

export function FacturasViewSkeleton({
  variant = "socios",
}: {
  variant?: ThemeVariant;
}) {
  return (
    <section className="space-y-6" aria-hidden="true">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>

      <SkeletonCard variant={variant}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <Skeleton className="h-8 w-56 max-w-full" />
            <Skeleton className="h-5 w-72 max-w-full" />
          </div>
          <Skeleton className="h-20 w-full rounded-2xl sm:w-40" />
        </div>

        <div className="mt-5 space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-[#d5e4e8] bg-[#fbfdfd] p-4"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <Skeleton className="h-7 w-40" />
                  <Skeleton className="h-5 w-52 max-w-full" />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Skeleton className="h-8 w-24 rounded-full" />
                  <Skeleton className="h-7 w-28" />
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-[#dfe9ec] pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-56 max-w-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-5 w-24" />
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-44 max-w-full" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-5 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </SkeletonCard>
    </section>
  );
}

export function CoraDashboardSkeleton() {
  return (
    <section className="space-y-6" aria-hidden="true">
      <div className="space-y-3">
        <Skeleton className="h-10 w-56 max-w-full" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>

      <SkeletonCard variant="cora">
        <div className="space-y-4">
          <Skeleton className="h-10 w-72 max-w-full" />
          <Skeleton className="h-5 w-full max-w-2xl" />
          <Skeleton className="h-5 w-11/12 max-w-xl" />
          <Skeleton className="h-11 w-32 rounded-xl" />
        </div>
      </SkeletonCard>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <SkeletonCard key={index} variant="cora">
            <div className="flex flex-col items-center justify-center gap-5">
              <Skeleton className="h-12 w-12 rounded-full" />
              <Skeleton className="h-7 w-32" />
            </div>
          </SkeletonCard>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SkeletonCard variant="cora">
          <div className="space-y-3">
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-5 w-52 max-w-full" />
          </div>

          <div className="mt-6 space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className={`flex items-center justify-between gap-4 pb-4 ${
                  index < 3 ? "border-b border-[#efe9f6]" : ""
                }`}
              >
                <Skeleton className="h-5 w-24" />
                <Skeleton
                  className={`${index === 3 ? "h-8 w-28" : "h-5 w-36"}`}
                />
              </div>
            ))}
          </div>

          <div className="mt-5">
            <Skeleton className="h-11 w-24 rounded-xl" />
          </div>
        </SkeletonCard>

        <SkeletonCard variant="cora">
          <div className="space-y-3">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-5 w-48 max-w-full" />
          </div>

          <div className="mt-6 space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className={`flex items-center justify-between gap-4 pb-4 ${
                  index < 3 ? "border-b border-[#efe9f6]" : ""
                }`}
              >
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-8 w-28 rounded-full" />
              </div>
            ))}
          </div>

          <div className="mt-5">
            <Skeleton className="h-11 w-24 rounded-xl" />
          </div>
        </SkeletonCard>
      </div>
    </section>
  );
}

export function SociosDashboardSkeleton() {
  return (
    <section className="space-y-6" aria-hidden="true">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonCard key={index} variant="socios">
            <div className="flex min-h-[128px] flex-col items-center justify-center gap-5">
              <Skeleton className="h-12 w-12 rounded-full" />
              <Skeleton className="h-7 w-28" />
            </div>
          </SkeletonCard>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SkeletonCard variant="socios">
          <div className="space-y-3">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-5 w-72 max-w-full" />
          </div>

          <div className="mt-5 rounded-3xl bg-[linear-gradient(135deg,#007c98_0%,#0e6277_100%)] p-5">
            <div className="space-y-4">
              <Skeleton className="h-4 w-20 bg-white/20" />
              <Skeleton className="h-10 w-40 bg-white/25" />
              <div className="h-px bg-white/15" />
              <Skeleton className="h-4 w-24 bg-white/20" />
              <Skeleton className="h-12 w-64 max-w-full bg-white/25" />
              <Skeleton className="h-5 w-72 max-w-full bg-white/20" />
            </div>
          </div>

          <div className="mt-5">
            <Skeleton className="h-6 w-28" />
          </div>
        </SkeletonCard>

        <SkeletonCard variant="socios">
          <div className="space-y-3">
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-5 w-60 max-w-full" />
          </div>

          <div className="mt-6 space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className={`flex items-center justify-between gap-4 pb-4 ${
                  index < 3 ? "border-b border-[#e2ecef]" : ""
                }`}
              >
                <Skeleton className="h-5 w-24" />
                <Skeleton className={`h-6 ${index === 3 ? "w-32" : "w-28"}`} />
              </div>
            ))}
          </div>

          <div className="mt-5">
            <Skeleton className="h-6 w-24" />
          </div>
        </SkeletonCard>
      </div>

      <SkeletonCard variant="socios">
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-5 w-72 max-w-full" />
            </div>
            <Skeleton className="h-8 w-20 rounded-full" />
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <Skeleton className="h-32 w-full rounded-3xl" />
            <div className="grid gap-4">
              <Skeleton className="h-20 w-full rounded-2xl" />
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </SkeletonCard>

      <SkeletonCard variant="socios">
        <div className="space-y-4">
          <Skeleton className="h-8 w-80 max-w-full" />
          <Skeleton className="h-5 w-full max-w-3xl" />
          <Skeleton className="h-5 w-11/12 max-w-2xl" />
          <Skeleton className="h-11 w-28 rounded-xl" />
        </div>
      </SkeletonCard>
    </section>
  );
}

export function ColaboradorComoTeFueSkeleton() {
  return (
    <section className="grid gap-4 sm:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <SkeletonCard key={index} variant="socios">
          <div className="space-y-5">
            <Skeleton className="h-3.5 w-28" />
            <div className="flex items-center gap-4">
              <div className="flex-1 space-y-2">
                <Skeleton className="mx-auto h-8 w-28" />
                <Skeleton className="mx-auto h-3.5 w-32" />
              </div>
              <Skeleton className="aspect-square w-28 rounded-full" />
            </div>
            <Skeleton className="h-36 w-full" />
          </div>
        </SkeletonCard>
      ))}
    </section>
  );
}

export function ColaboradorRankingSkeleton() {
  return (
    <section className="space-y-4" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} variant="socios">
            <div className="flex flex-col items-center gap-3">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="aspect-square w-28 rounded-full" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </SkeletonCard>
        ))}
      </div>
      <Skeleton className="h-10 w-48 rounded-full" />
      <Skeleton className="h-16 w-full" />
      <SkeletonCard variant="socios">
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="h-5 w-6" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3 w-16" />
              </div>
              <div className="hidden flex-1 space-y-1.5 sm:block">
                <Skeleton className="h-2.5 w-full" />
                <Skeleton className="h-2.5 w-full" />
              </div>
            </div>
          ))}
        </div>
      </SkeletonCard>
    </section>
  );
}

export function ColaboradorVentasSkeleton() {
  return (
    <section className="space-y-4" aria-hidden="true">
      {[3, 5].map((cantidad) => (
        <div
          key={cantidad}
          className={`grid gap-4 ${cantidad === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-5"}`}
        >
          {Array.from({ length: cantidad }).map((_, index) => (
            <SkeletonCard key={index} variant="socios">
              <div className="flex flex-col items-center gap-4">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton
                  className={`aspect-square w-full rounded-full ${cantidad === 3 ? "max-w-[12.5rem]" : "max-w-[10rem]"}`}
                />
              </div>
            </SkeletonCard>
          ))}
        </div>
      ))}
      <SkeletonCard variant="socios">
        <div className="space-y-4">
          <Skeleton className="h-5 w-64" />
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="h-6 w-6 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-3/5" />
                <Skeleton className="h-3 w-2/5" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </SkeletonCard>
    </section>
  );
}

export function PedidosCoraSkeleton({
  variant = "socios",
}: {
  variant?: ThemeVariant;
}) {
  return (
    <section aria-hidden="true">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className={`w-full rounded-2xl border p-4 ${themeCardClass[variant]}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-4 w-32 max-w-full" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
            </div>

            <div className="mt-4 space-y-3">
              {Array.from({ length: 3 }).map((__, rowIndex) => (
                <div
                  key={rowIndex}
                  className="flex items-center justify-between gap-3"
                >
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
