import Image from "next/image";
import Link from "next/link";


export function HeaderLogo() {
  return (
    <Link href="/" className="logo">
      <Image
        src="/logo/site-full-logo.svg"
        alt="Vrindavan Rasa"
        width={481}
        height={107}
        className="logo-image logo-image--desktop logo-image--full"
        priority
      />
      <Image
        src="/logo/site-full-logo.svg"
        alt="Vrindavan Rasa"
        width={481}
        height={107}
        className="logo-image logo-image--mobile"
        priority
      />
    </Link>
  );
}
