import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense, lazy } from "react";
import AccessBar from "@/components/AccessBar";
import FloatingActions from "@/components/FloatingActions";
import SiteNav from "@/components/SiteNav";
import type { NeedId } from "@/lib/help-topics";
import { useState } from "react";
import Home from "@/pages/Home";

import States from "@/pages/States";
import MapView from "@/pages/MapView";

import NotFound from "@/pages/not-found";

const Centres = lazy(() => import("@/pages/Centres"));
const CentreDetail = lazy(() => import("@/pages/CentreDetail"));
const HelpFinder = lazy(() => import("@/pages/HelpFinder"));
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: false,
      networkMode: "always",
    },
  },
});

function Router() {
  // Keep the selected topic out of browser history and clear it after the finder reads it.
  const [topic, setTopic] = useState<NeedId>("unsure");
  return (
    <Switch>
      <Route path="/">
        <Home onTopic={setTopic} />
      </Route>
      <Route path="/centres" component={Centres} />
      <Route path="/centres/:id" component={CentreDetail} />
      <Route path="/states" component={States} />
      <Route path="/map" component={MapView} />
      <Route path="/help-finder">
        <HelpFinder initialNeed={topic} onConsume={() => setTopic("unsure")} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AccessBar>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <SiteNav />
          <Suspense
            fallback={
              <div role="status" className="p-6 text-center">
                …
              </div>
            }
          >
            <Router />
          </Suspense>
        </WouterRouter>
        <FloatingActions />
      </AccessBar>
    </QueryClientProvider>
  );
}

export default App;
