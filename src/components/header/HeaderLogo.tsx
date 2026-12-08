import Image from "next/image";
import Link from "next/link";

export function HeaderLogo() {
  return (
    <Link href="/" className="logo" aria-label="Vrindavan Tattva home">
      <Image
        src="/logo/site-vertical-logo.svg"
        alt="Vrindavan Tattva"
        width={792}
        height={488}
        className="logo-image logo-image--vertical newchanges"
        priority
      />
    </Link>
  );
}
