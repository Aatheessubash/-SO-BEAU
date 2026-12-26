import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <i className="routePending" aria-hidden="true" /> : null;
}

// Keep routing and cancellation with Next. The arrival animation belongs to the destination.
export default function StoreLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <Pending />
    </Link>
  );
}
