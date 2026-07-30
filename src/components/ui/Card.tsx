export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-md border border-hairline bg-paper-raised ${className}`}>
      {children}
    </div>
  );
}
