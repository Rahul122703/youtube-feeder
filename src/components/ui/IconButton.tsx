import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Accessible name (icon-only buttons must have one). */
  label: string;
  children: ReactNode;
  tone?: "default" | "danger" | "solid";
  size?: "md" | "sm";
};

const tones = {
  default: "text-muted hover:bg-surface-2 hover:text-fg",
  danger: "text-muted hover:bg-surface-2 hover:text-danger",
  solid: "bg-surface-2 text-fg hover:bg-surface-3",
};

/** Square icon button: 44px touch target on mobile, 36px (or 32px) from `sm` up. */
const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
  { label, children, tone = "default", size = "md", className = "", type = "button", ...rest },
  ref,
) {
  const dims = size === "md" ? "size-11 sm:size-9" : "size-11 sm:size-8";
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={`grid shrink-0 place-items-center rounded-full transition-colors duration-150 active:opacity-70 disabled:pointer-events-none disabled:opacity-30 ${dims} ${tones[tone]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
});

export default IconButton;
