"use client";
import { usePathname } from "next/navigation";
import { useT } from "./lang";

const Bar = ({ className }: { className: string }) => <div className={`bone ${className}`} />;
const Lines = ({ count }: { count: number }) => <div className="mt-5 space-y-5">{Array.from({ length: count }, (_, i) => <div key={i} className="flex items-center justify-between gap-6"><Bar className="h-4 w-2/5" /><Bar className="h-4 w-14" /></div>)}</div>;
const Card = ({ lines = 3, className = "" }: { lines?: number; className?: string }) => <div className={`part ${className}`}><Bar className="h-6 w-44 max-w-full" /><Lines count={lines} /></div>;

function Shape({ path }: { path: string }) {
  if (path === "/dashboard") return <><div className="grid gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="part flex justify-between gap-3 sm:p-5"><div className="grow"><Bar className="mt-1 h-4 w-24" /><Bar className="mt-3 h-5 w-20" /></div><Bar className="size-11 rounded-xl" /></div>)}</div><Card lines={2} /><Card lines={4} /></>;
  if (path === "/jobs") return <><Bar className="h-12 w-full rounded-xl" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="part"><Bar className="h-6 w-40 max-w-full" /><Bar className="mt-4 h-4 w-full" /><Bar className="mt-3 h-4 w-3/4" /><Bar className="mt-6 h-2.5 w-full" /><Bar className="mt-6 h-12 w-full rounded-xl" /></div>)}</div></>;
  if (path === "/gap" || path.startsWith("/report")) return <><div className="grid gap-5 md:grid-cols-[18rem_1fr]"><div className="part flex flex-col items-center"><Bar className="h-5 w-40" /><Bar className="mt-5 size-36 rounded-full" /><Bar className="mt-6 h-5 w-32" /></div><Card lines={5} /></div><Card lines={6} /></>;
  return <><Card lines={2} /><Card lines={5} /></>;
}

/** Shown while a page loads. It has the shape of the page that is coming, so nothing jumps when the page arrives. */
export function Skeleton() {
  const t = useT();
  const path = usePathname();
  return (
    <div role="status">
      <span className="sr-only">{t("Loading…", "खुल रहा है…")}</span>
      <div aria-hidden="true"><Bar className="h-9 w-56 max-w-full" /><Bar className="mt-3 mb-6 h-4 w-72 max-w-full" /><div className="space-y-5"><Shape path={path} /></div></div>
    </div>
  );
}
