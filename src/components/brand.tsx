import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="#0b3d6b" />
      <path d="M262 112 L262 318 L380 318 Z" fill="#ffffff" />
      <path d="M246 150 L246 318 L150 318 Z" fill="#efe7d6" />
      <path d="M128 336 H392 L360 378 H160 Z" fill="#ffffff" />
      <path d="M112 404 q24 -16 48 0 t48 0 t48 0 t48 0 t48 0 t48 0" fill="none" stroke="#6fb3ff" strokeWidth="14" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${SITE_NAME} home`}>
      <LogoMark />
      <span className={`font-display text-lg font-semibold tracking-tight ${inverted ? "text-white" : ""}`}>
        {SITE_NAME}
      </span>
    </Link>
  );
}
