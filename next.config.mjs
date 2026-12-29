/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  /* 2026-12-27 — LES IMAGES DE LA CATHÉDRALE ET DE LA MAIRIE SE GARDENT. Sans cette ligne, le site dit de tout revérifier à chaque visite (`max-age=0`) : deux cents allers-retours avant d'ouvrir une église déjà téléchargée.
     ⚠️ Seulement quand l'adresse porte l'empreinte de l'image (`?v=…`) : une image refaite change d'adresse. Sans empreinte, une image gardée un an resterait l'ancienne un an. */
  async headers() {
    return [{ source: "/town/:lieu(nef|mairie|salon)/:image*", has: [{ type: "query", key: "v" }], headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  }
};

export default nextConfig;
