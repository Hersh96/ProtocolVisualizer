/**
 * Tiny classnames joiner. Filters falsy values so you can write
 * cn("base", active && "active", disabled && "opacity-50").
 * Kept dependency-free on purpose.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
