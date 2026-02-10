import { useComponentLoader } from "../hooks/useComponentLoader";

interface RemoteComponentProps {
  componentId: string;
  props: Record<string, unknown>;
}

export default function RemoteComponent({
  componentId,
  props,
}: RemoteComponentProps) {
  const { Component, loading, error } = useComponentLoader(componentId);

  if (loading) {
    return (
      <div className="flex h-64 w-full max-w-sm animate-pulse items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50">
        <div className="flex flex-col items-center gap-2">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
          <span className="text-xs text-slate-500">Loading component...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 w-full max-w-sm items-center justify-center rounded-2xl border border-red-500/20 bg-red-950/20 p-5">
        <div className="text-center">
          <p className="text-sm font-medium text-red-400">
            Failed to load component
          </p>
          <p className="mt-1 text-xs text-red-400/60">{error}</p>
        </div>
      </div>
    );
  }

  if (!Component) return null;

  return <Component {...props} />;
}
