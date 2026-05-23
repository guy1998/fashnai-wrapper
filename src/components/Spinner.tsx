interface SpinnerProps {
  size?: number;
  color?: string;
}

export function Spinner({ size = 32, color = '#6366f1' }: SpinnerProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ animation: 'fashnai-spin 0.75s linear infinite' }}
      aria-hidden="true"
    >
      <style>{`@keyframes fashnai-spin { to { transform: rotate(360deg); } }`}</style>
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth="2.5"
        strokeOpacity="0.25"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
