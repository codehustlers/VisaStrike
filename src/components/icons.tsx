import { type SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center" {...props}>
      <span className="font-headline text-2xl font-bold text-primary">
        Visa
      </span>
      <span className="font-headline text-2xl font-bold text-accent">
        Strike
      </span>
    </div>
  );
}
