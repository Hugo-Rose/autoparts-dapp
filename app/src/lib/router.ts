import { useEffect, useState } from "react";

/** Screens of the app, addressed by the URL hash (no server routing needed). */
export type Route =
  | { name: "parts" }
  | { name: "new" }
  | { name: "part"; address: string }
  | { name: "market" };

export function parseHash(hash: string): Route {
  const [, page, arg] = hash.replace(/^#/, "").split("/");
  if (page === "new") return { name: "new" };
  if (page === "part" && arg) return { name: "part", address: arg };
  if (page === "market") return { name: "market" };
  return { name: "parts" };
}

export function href(route: Route): string {
  switch (route.name) {
    case "new":
      return "#/new";
    case "part":
      return `#/part/${route.address}`;
    case "market":
      return "#/market";
    default:
      return "#/";
  }
}

export function navigate(route: Route): void {
  window.location.hash = href(route);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
