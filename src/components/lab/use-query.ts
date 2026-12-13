import { useSyncExternalStore } from "react";

function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("lab-query", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("lab-query", refresh);
  };
}
const server = () => null;
const browser = () => location.search;

// Static markup can include the default controls and poster without
// downloading the default model before the browser reads a shared link.
export function useQuery() {
  return useSyncExternalStore(subscribe, browser, server);
}

export function updateQuery(name: string, value: string) {
  const url = new URL(location.href);
  url.searchParams.set(name, value);
  history.replaceState(null, "", url);
  window.dispatchEvent(new Event("lab-query"));
}
