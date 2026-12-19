import { useEffect, useState } from "react";

export type Route = "landing" | "login" | "app";

const ROUTE_TO_HASH: Record<Route, string> = {
  landing: "#/",
  login: "#/masuk",
  app: "#/teknisi",
};

function parseHash(hash: string): Route {
  if (hash.startsWith("#/masuk")) return "login";
  if (hash.startsWith("#/teknisi")) return "app";
  return "landing";
}

/** Router hash sederhana: tetap jalan di GitHub Pages tanpa konfigurasi server. */
export function useHashRoute(): [Route, (next: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = (next: Route) => {
    if (window.location.hash !== ROUTE_TO_HASH[next]) {
      window.location.hash = ROUTE_TO_HASH[next];
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  return [route, navigate];
}
