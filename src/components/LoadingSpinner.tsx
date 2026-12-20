interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
  decorative?: boolean;
}

export function LoadingSpinner({ size = 'md', className = '', label = 'Loading', decorative = false }: LoadingSpinnerProps) {
  const sizeClasses = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return (
    <span className={`relative inline-block shrink-0 ${sizeClasses[size]} ${className}`}
      role={decorative ? undefined : 'status'} aria-hidden={decorative || undefined}>
      {!decorative && <span className="sr-only">{label}</span>}
      <span className="absolute inset-0 rounded-full border-2 border-current opacity-25" />
      <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-current motion-safe:animate-spin" />
    </span>
  );
}
