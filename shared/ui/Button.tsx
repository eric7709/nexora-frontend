import {
forwardRef,
type ButtonHTMLAttributes,
type ReactNode
} from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  isLoading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
}

const VARIANTS: Record<ButtonVariant,
  string> = {
  primary:
    'bg-[#2F5BEA] text-white hover:bg-[#2549C4] focus-visible:ring-[#2F5BEA]/30',
  secondary:
    'border border-[#CBD0DA] bg-white text-[#14213D] hover:bg-[#F4F5F7] focus-visible:ring-[#2F5BEA]/30',
  ghost:
    'text-[#2F5BEA] hover:bg-[#E8EEFF] focus-visible:ring-[#2F5BEA]/30',
  success:
    'bg-[#067647] text-white hover:bg-[#05603A] focus-visible:ring-[#067647]/30',
  danger:
    'bg-[#B42318] text-white hover:bg-[#912018] focus-visible:ring-[#B42318]/30',
};

const SIZES: Record<ButtonSize,
  string> = {
  sm: 'h-8 px-2.5 text-[11px]',
  md: 'h-10 px-3 text-xs',
  lg: 'h-11 px-4 text-[13px]',
};

const Button = forwardRef<HTMLButtonElement,
  ButtonProps>(function Button(
    {
      variant = 'primary',
      size = 'md',
      leftIcon,
      rightIcon,
      isLoading = false,
      loadingText,
      fullWidth = false,
      disabled,
      type = 'button',
      className = '',
      children,
      ...rest
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        className={`inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]
          } ${SIZES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
        {...rest}
      >
        {isLoading ? (
          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        {isLoading && loadingText ? loadingText : children}
        {!isLoading && rightIcon}
      </button>
    );
  });

export default Button;
