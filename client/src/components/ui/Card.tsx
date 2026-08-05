import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, hoverable = false, className, ...props }) => {
  return (
    <div
      className={twMerge(
        clsx(
          "glass-card rounded-xl p-5 shadow-xl border border-slate-800/80",
          hoverable && "glass-card-hover cursor-pointer",
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};
