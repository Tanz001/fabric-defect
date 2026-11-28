import React, { useRef } from 'react';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  strength?: number;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  cursorLabel?: string;
}

export function MagneticButton({
  children,
  onClick,
  href,
  className = '',
  strength = 0.28,
  disabled = false,
  type = 'button',
  ariaLabel,
  cursorLabel,
}: MagneticButtonProps) {
  const elRef = useRef<HTMLElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled || !elRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = elRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    elRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (!elRef.current) return;
    elRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  const sharedProps = {
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    'data-cursor': 'true',
    'data-cursor-label': cursorLabel,
    'aria-label': ariaLabel,
    style: {
      transition:
        'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.25s ease',
    } as React.CSSProperties,
    className: `inline-flex items-center justify-center whitespace-nowrap shrink-0 active:scale-[0.97] ${className}`,
  };

  if (href) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={(e) => {
          if (onClick) {
            e.preventDefault();
            onClick();
          }
        }}
        {...sharedProps}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={onClick}
      {...sharedProps}
    >
      {children}
    </button>
  );
}
