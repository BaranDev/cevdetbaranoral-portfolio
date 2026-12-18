import type { HTMLAttributes } from "react";

export const AnimatedSection = ({
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) => <div {...rest}>{children}</div>;

export const AnimatedItem = ({
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) => <div {...rest}>{children}</div>;
