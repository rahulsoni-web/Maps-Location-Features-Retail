"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { StoreMap } from "./StoreMap";

const DynamicStoreMap = dynamic(
  () => import("./StoreMap").then((mod) => mod.StoreMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-500">
        Loading interactive map…
      </div>
    ),
  }
);

export function StoreMapDynamic(props: ComponentProps<typeof StoreMap>) {
  return <DynamicStoreMap {...props} />;
}
