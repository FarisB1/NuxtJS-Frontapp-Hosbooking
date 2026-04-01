import { cn } from '@/lib';
import { useTranslation } from 'react-i18next';
import logo from "@/assets/hosbooking.png";

interface LoaderOverlayProps {
  className?: string;
  label?: string;
  visible?: boolean;
  size?: number;   // px
  showLabel?: boolean;
}

export function LoaderOverlay({
                                className,
                                label,
                                visible = true,
                                size = 120,
                                showLabel = true,
                              }: LoaderOverlayProps) {
  const { t } = useTranslation();
  if (!visible) return null;

  return (
    <div
      className={cn(
        "fixed top-0 left-0 w-screen h-screen z-50",
        "flex flex-col items-center justify-center",
        "bg-[color:var(--background)]/60 backdrop-blur-sm",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <LogoBreath size={size} />
      {showLabel && (
        <span className="mt-6 text-sm sm:text-base font-medium text-[color:var(--muted-foreground)]">
          {label || t('loading.default')}
        </span>
      )}
    </div>
  );
}

function LogoBreath({ size = 120 }: { size?: number }) {
  const px = `${size}px`;
  return (
    <div className="flex items-center justify-center">
      <img
        src={logo}
        alt="HosBooking"
        style={{
          width: px,
          height: px,
          objectFit: "contain",
        }}
        className="motion-safe:animate-[breathe_1800ms_ease-in-out_infinite]
                   select-none pointer-events-none"
        draggable={false}
      />

      <style>
        {`
          @keyframes breathe {
            0%   { transform: scale(0.98); opacity: 0.92; }
            50%  { transform: scale(1.04); opacity: 1; }
            100% { transform: scale(0.98); opacity: 0.92; }
          }
        `}
      </style>
    </div>
  );
}
