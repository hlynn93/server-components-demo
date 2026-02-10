import { useState, useEffect, ComponentType } from "react";

interface ManifestEntry {
  url: string;
  scope: string;
  module: string;
}

type Manifest = Record<string, ManifestEntry>;

// Single shared promise for all concurrent callers
const loadingPromises = new Map<string, Promise<ComponentType<any>>>();
let manifestPromise: Promise<Manifest> | null = null;

function fetchManifest(): Promise<Manifest> {
  if (!manifestPromise) {
    manifestPromise = fetch("http://localhost:4002/components-manifest.json")
      .then((res) => {
        if (!res.ok) throw new Error(`Registry responded with ${res.status}`);
        return res.json() as Promise<Manifest>;
      });
  }
  return manifestPromise;
}

function loadScript(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(
      `script[src="${url}"]`
    ) as HTMLScriptElement | null;

    if (existing) {
      // Script tag exists — if already loaded, resolve immediately.
      // If still loading, wait for it.
      if (existing.dataset.loaded === "true") {
        resolve();
      } else {
        existing.addEventListener("load", () => resolve());
        existing.addEventListener("error", () =>
          reject(new Error(`Failed to load script: ${url}`))
        );
      }
      return;
    }

    const script = document.createElement("script");
    script.src = url;
    script.type = "text/javascript";
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
    document.head.appendChild(script);
  });
}

async function initAndLoad(
  entry: ManifestEntry
): Promise<ComponentType<any>> {
  await loadScript(entry.url);

  // @ts-ignore — Rspack/Webpack runtime API
  await __webpack_init_sharing__("default");

  const container = (window as any)[entry.scope];
  if (!container) {
    throw new Error(`Remote container "${entry.scope}" not found on window`);
  }

  // @ts-ignore — Rspack/Webpack runtime API
  await container.init(__webpack_share_scopes__.default);

  const factory = await container.get(entry.module);
  const Module = factory();
  return Module.default || Module;
}

function loadRemoteComponent(
  entry: ManifestEntry
): Promise<ComponentType<any>> {
  const cacheKey = `${entry.scope}:${entry.module}`;

  // If there's already an in-flight or resolved promise for this key, reuse it
  if (!loadingPromises.has(cacheKey)) {
    loadingPromises.set(cacheKey, initAndLoad(entry));
  }

  return loadingPromises.get(cacheKey)!;
}

interface UseComponentLoaderResult {
  Component: ComponentType<any> | null;
  loading: boolean;
  error: string | null;
}

export function useComponentLoader(
  componentId: string
): UseComponentLoaderResult {
  const [Component, setComponent] = useState<ComponentType<any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const manifest = await fetchManifest();
        const entry = manifest[componentId];

        if (!entry) {
          throw new Error(
            `Component "${componentId}" not found in registry manifest`
          );
        }

        const Comp = await loadRemoteComponent(entry);

        if (!cancelled) {
          setComponent(() => Comp);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unknown error loading component"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [componentId]);

  return { Component, loading, error };
}
