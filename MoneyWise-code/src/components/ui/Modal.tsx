import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Centered dialog on desktop, bottom sheet on mobile. */
export function Modal({ title, onClose, children }: ModalProps): JSX.Element {
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-brand-charcoal/40 p-0 sm:p-gutter-xl"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto mw-scroll bg-light-surface rounded-t-2xl sm:rounded-2xl p-gutter-xl shadow-ambient flex flex-col gap-gutter-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-sm">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-stone text-on-brand-stone transition-colors duration-state-change hover:bg-light-surface-container-high"
          >
            <Icon name="close" className="text-headline-sm" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
