import Image from "next/image";

export function BrandLogo() {
  return (
    <Image
      src="/images/studio/logo-clean.png"
      alt="Kilishi Express"
      width={883}
      height={456}
      className="h-[3.25rem] w-auto lg:h-[3.75rem]"
      sizes="130px"
      preload
    />
  );
}
