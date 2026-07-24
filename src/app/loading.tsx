export default function Loading() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-secondary" />
        <p className="text-sm text-muted-foreground">Loading Scripture...</p>
      </div>
    </div>
  );
}
