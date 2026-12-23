import Image from "next/image";

import type { FlagCode } from "@/data/languages";

interface CountryFlagProps {
  country: FlagCode;
}

export function CountryFlag({ country }: CountryFlagProps) {
  return (
    <Image
      src={`/images/flags/${country}.svg`}
      alt=""
      width={20}
      height={15}
      unoptimized
      className="shrink-0 rounded-sm ring-1 ring-black/10"
    />
  );
}
