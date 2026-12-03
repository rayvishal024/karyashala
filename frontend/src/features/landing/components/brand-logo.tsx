import Image from "next/image";

type BrandLogoProps = {
     size?: "nav" | "footer";
};

export function BrandLogo({ size = "nav" }: BrandLogoProps) {
     const height = size === "footer" ? "h-6" : "h-7";
     const priority = size === "nav";

     return (
          <>
               <Image
                    src="/brand/karyashala-logo-light.svg"
                    alt="Karyashala"
                    width={1003}
                    height={180}
                    priority={priority}
                    className={`${height} w-auto dark:hidden`}
               />
               <Image
                    src="/brand/karyashala-logo-dark.svg"
                    alt="Karyashala"
                    width={1003}
                    height={180}
                    priority={priority}
                    className={`hidden ${height} w-auto dark:block`}
               />
          </>
     );
}