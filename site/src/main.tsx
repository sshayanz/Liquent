import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./site.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app";
import { loadWallpaper, loadWallpapers } from "./backdrops/wallpaper";
import { loadLanguage, splitPath } from "./i18n";

const open = () =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// The page opens in its language, with the picture it opens on in place:
// it waits for the language's words, and for the picture, but not long. The
// other pictures come once it's open.
const { lang } = splitPath(location.pathname);
const words = loadLanguage(lang);
const picture = Promise.race([loadWallpaper("ocean"), new Promise((resolve) => setTimeout(resolve, 600))]);
Promise.all([words.catch(() => {}), picture]).then(() => {
  open();
  const rest = () => void loadWallpapers();
  if ("requestIdleCallback" in window) requestIdleCallback(rest, { timeout: 2000 });
  else setTimeout(rest, 500);
});
