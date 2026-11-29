import { Link as AstryxLink } from '@astryxdesign/core/Link';
import { Text as AstryxText } from '@astryxdesign/core/Text';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import * as React from 'react';

import { cn } from '../lib/cn';

const AstryxLinkRuntime = AstryxLink as unknown as React.ElementType;
const AstryxTextRuntime = AstryxText as unknown as React.ElementType;

const BreadcrumbSeparatorContext = React.createContext<React.ReactNode | undefined>(undefined);

export const Breadcrumb = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<'nav'> & { separator?: React.ReactNode }
>(function Breadcrumb({ separator, ...props }, ref) {
  return (
    <BreadcrumbSeparatorContext.Provider value={separator}>
      <nav ref={ref} aria-label="breadcrumb" {...props} />
    </BreadcrumbSeparatorContext.Provider>
  );
});

export const BreadcrumbList = React.forwardRef<
  HTMLOListElement,
  React.ComponentPropsWithoutRef<'ol'>
>(function BreadcrumbList({ className, ...props }, ref) {
  return (
    <ol
      ref={ref}
      className={cn(
        'flex flex-wrap items-center gap-1.5 break-words text-sm text-muted-foreground sm:gap-2.5',
        className,
      )}
      {...props}
    />
  );
});

export const BreadcrumbItem = React.forwardRef<HTMLLIElement, React.ComponentPropsWithoutRef<'li'>>(
  function BreadcrumbItem({ className, ...props }, ref) {
    return (
      <li ref={ref} className={cn('inline-flex items-center gap-1.5', className)} {...props} />
    );
  },
);

export const BreadcrumbLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentPropsWithoutRef<'a'> & { asChild?: boolean }
>(function BreadcrumbLink({ asChild, className, children, ...props }, ref) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ref,
      className: cn(
        (children.props as { className?: string }).className,
        'transition-colors hover:text-foreground',
        className,
      ),
      ...props,
    } as Partial<React.HTMLAttributes<HTMLElement>>);
  }

  if (props.href) {
    return (
      <AstryxLinkRuntime
        ref={ref}
        className={cn('transition-colors hover:text-foreground', className)}
        {...props}
      >
        {children}
      </AstryxLinkRuntime>
    );
  }

  return (
    <a ref={ref} className={cn('transition-colors hover:text-foreground', className)} {...props}>
      {children}
    </a>
  );
});

export const BreadcrumbPage = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'>
>(function BreadcrumbPage({ className, ...props }, ref) {
  return (
    <AstryxTextRuntime
      ref={ref}
      as="span"
      aria-current="page"
      className={cn('font-normal text-foreground', className)}
      {...props}
    />
  );
});

export function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<'li'>) {
  const separator = React.useContext(BreadcrumbSeparatorContext);

  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={cn('[&>svg]:size-3.5', className)}
      {...props}
    >
      {children !== undefined ? children : separator !== undefined ? separator : <ChevronRight />}
    </li>
  );
}

export function BreadcrumbEllipsis({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      role="presentation"
      aria-hidden="true"
      className={cn('flex h-9 w-9 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontal className="h-4 w-4" />
      <span className="sr-only">More</span>
    </span>
  );
}
