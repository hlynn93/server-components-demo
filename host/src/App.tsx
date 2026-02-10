import RemoteComponent from "./components/RemoteComponent";

// Mock "User Dashboard API" response — in production this would come from a backend
const dashboardLayout = {
  layout: [
    {
      component: "stock-card",
      props: {
        symbol: "AAPL",
        price: 237.49,
        change: 1.42,
        analysis:
          "Apple continues to show strength driven by Services revenue growth and the iPhone 16 cycle. Analysts maintain an overweight rating.",
      },
    },
    {
      component: "stock-card",
      props: {
        symbol: "GOOGL",
        price: 192.13,
        change: -0.87,
        analysis:
          "Alphabet faces near-term headwinds from regulatory scrutiny in the EU. Cloud growth remains solid at 28% YoY.",
      },
    },
    {
      component: "stock-card",
      props: {
        symbol: "MSFT",
        price: 441.06,
        change: 2.15,
        analysis:
          "Microsoft's Azure revenue accelerated for the second consecutive quarter. Copilot monetization is ahead of internal targets.",
      },
    },
    {
      component: "stock-card",
      props: {
        symbol: "TSLA",
        price: 352.78,
        change: -3.21,
        analysis:
          "Tesla faces margin pressure from ongoing price cuts in China. FSD v13 rollout and energy storage segment provide upside catalysts.",
      },
    },
  ],
};

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mx-auto max-w-5xl">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10">
            <span className="text-lg font-bold text-sky-400">F</span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-100">
              Financial Dashboard
            </h1>
            <p className="text-xs text-slate-500">
              Server-Driven UI &middot; Module Federation
            </p>
          </div>
        </div>
        <div className="mt-6 border-b border-slate-800" />
      </header>

      {/* Dashboard Grid — rendered from server layout config */}
      <main className="mx-auto mt-8 max-w-5xl">
        <h2 className="mb-5 text-sm font-medium uppercase tracking-widest text-slate-500">
          Watchlist
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
          {dashboardLayout.layout.map((item, index) => (
            <RemoteComponent
              key={`${item.component}-${index}`}
              componentId={item.component}
              props={item.props}
            />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="mx-auto mt-16 max-w-5xl border-t border-slate-800 pt-6">
        <p className="text-center text-xs text-slate-600">
          SDUI POC &middot; Components loaded dynamically via Module Federation
          at runtime
        </p>
      </footer>
    </div>
  );
}
