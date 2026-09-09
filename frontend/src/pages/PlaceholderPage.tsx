interface PlaceholderPageProps {
  title: string;
  description?: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6">
      <h1 className="text-headline mb-2" style={{ color: 'var(--color-text-primary)' }}>
        {title}
      </h1>
      <p className="text-body" style={{ color: 'var(--color-text-muted)', maxWidth: 400, textAlign: 'center' }}>
        {description || 'This page will be implemented in a later phase.'}
      </p>
    </div>
  );
}
