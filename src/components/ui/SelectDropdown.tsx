import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
}

interface SelectDropdownProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly DropdownOption<T>[];
  ariaLabel: string;
  id?: string;
  size?: 'sm' | 'md';
  className?: string;
  disabled?: boolean;
}

export function SelectDropdown<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
  id,
  size = 'md',
  className = '',
  disabled = false,
}: SelectDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((opt) => opt.value === value),
    ),
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const toggleOpen = () => {
    if (disabled) return;
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        const idx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
      }
      return next;
    });
  };

  const selectIndex = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isOpen) {
        const idx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
        setIsOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        const idx = options.findIndex((opt) => opt.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
        setIsOpen(true);
      } else {
        setHighlightedIndex(
          (prev) => (prev - 1 + options.length) % options.length,
        );
      }
    } else if (event.key === 'Home' && isOpen) {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === 'End' && isOpen) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if ((event.key === 'Enter' || event.key === ' ') && isOpen) {
      event.preventDefault();
      selectIndex(highlightedIndex);
    }
  };

  const heightClass = size === 'sm' ? 'h-9 px-3 text-sm' : 'h-10 px-3.5 text-sm';

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        className={`flex w-full min-w-[148px] items-center justify-between gap-2.5 rounded-xl border bg-white font-medium text-[#101828] shadow-2xs transition-all duration-150 cursor-pointer focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${heightClass} ${
          isOpen
            ? 'border-[#0866F5]'
            : 'border-[#E5EAF2] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] focus-visible:border-[#0866F5]'
        }`}
      >
        <span className="truncate">{selectedOption?.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#667085] transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#0866F5]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        aria-hidden={!isOpen}
        className={`absolute left-0 z-50 mt-1.5 min-w-full w-max max-w-[260px] origin-top-left space-y-0.5 rounded-xl border border-[#E5EAF2] bg-white p-1.5 shadow-lg transition-all duration-150 ease-out ${
          isOpen
            ? 'pointer-events-auto scale-100 opacity-100'
            : 'pointer-events-none scale-95 opacity-0'
        }`}
      >
        {options.map((option, index) => {
          const isSelected = option.value === value;
          const isHighlighted = index === highlightedIndex;
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              tabIndex={isOpen ? 0 : -1}
              aria-selected={isSelected}
              onMouseEnter={() => setHighlightedIndex(index)}
              onClick={() => selectIndex(index)}
              className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer focus:outline-none focus-visible:outline-none ${
                isSelected
                  ? 'bg-[#EFF6FF] font-medium text-[#0866F5]'
                  : isHighlighted
                    ? 'bg-[#F5F8FF] text-[#101828]'
                    : 'text-[#101828] hover:bg-[#F5F8FF]'
              }`}
            >
              <span className="truncate">{option.label}</span>
              {isSelected && (
                <Check
                  className="h-4 w-4 shrink-0 text-[#0866F5]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
