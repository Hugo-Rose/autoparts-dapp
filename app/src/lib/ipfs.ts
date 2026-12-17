/**
 * IPFS uploads from the browser, through the dev/preview server proxy
 * (`/pinata` → uploads.pinata.cloud, see vite.config.ts). The Pinata key stays
 * on the server side: it is never shipped to the browser.
 */

export interface Uploaded {
  cid: string;
}

export async function uploadToIpfs(content: Blob, name: string): Promise<Uploaded> {
  const form = new FormData();
  form.append("file", content, name);
  form.append("name", name);
  form.append("network", "public");

  let res: Response;
  try {
    res = await fetch("/pinata/v3/files", { method: "POST", body: form });
  } catch {
    throw new Error("Proxy IPFS injoignable : lancez le front avec `npm run dev` ou `npm run preview`.");
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error("Clé Pinata absente ou refusée : renseignez PINATA_JWT dans le fichier .env à la racine du dépôt.");
  }
  if (!res.ok) {
    throw new Error(`Échec de l'upload IPFS (${res.status}).`);
  }
  const { data } = await res.json();
  return { cid: data.cid };
}

export function uploadJsonToIpfs(json: unknown, name: string): Promise<Uploaded> {
  const blob = new Blob([JSON.stringify(json, null, 2)], { type: "application/json" });
  return uploadToIpfs(blob, name);
}
