import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-toast-pop"
    >
      <div className="flex items-center gap-2 rounded-lg border border-[#24324B] bg-[#101622] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] shadow-2xl whitespace-nowrap">
        <Check className="h-4 w-4 text-[#38BDF8] shrink-0" strokeWidth={2.4} />
        <span>{message}</span>
      </div>
    </div>
  );
}
