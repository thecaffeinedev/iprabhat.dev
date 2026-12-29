import { parse } from "node-html-parser";

// The CMS owns the Markdown. Artwork is optional, so new entries still work
// before they have an icon or photo.
const artwork: Record<string, string> = {
  "Macbook Pro M5-Pro (2026)": "mac.webp",
  "NuPhy Kick75": "kick.webp",
  "Logitech MX MASTER 3S": "mouse.webp",
  "HyperX SoloCast Microphone": "mic.webp",
  "Apple Airpods Pro 3": "pods.webp",
  "Visual Studio Code": "vscode.png",
  Neovim: "neovim.svg",
  Zed: "zed.png",
  Rex: "rex.png",
  Ghostty: "ghostty.png",
  Starship: "starship.webp",
  Orbstack: "orbstack.png",
  Git: "git.svg",
  HTTPie: "httpie.webp",
  Bruno: "bruno.png",
  "Beekeeper Studio": "beekeeper.webp",
  RedisInsight: "redis.svg",
  Namecheap: "namecheap.svg",
  Vercel: "vercel.svg",
  Railway: "railway.svg",
  GitHub: "github.svg",
  AWS: "amazonwebservices.svg",
  Chrome: "chrome.png",
  Firefox: "firefox.png",
  Bear: "bear.png",
  UpNote: "getupnote.png",
  Rectangle: "rectangleapp.png",
};
const photos = new Set(["kick.webp", "mouse.webp", "mic.webp", "pods.webp"]);
const mono = new Set([
  "httpie.webp",
  "github.svg",
  "vercel.svg",
  "railway.svg",
  "amazonwebservices.svg",
]);

export function prepareUses(html: string) {
  const root = parse(html);
  const sections = root
    .querySelectorAll("h2")
    .map((h) => ({ id: h.id, title: h.text }));
  const figure = root.querySelector(".uses-hero");
  const desk = figure?.querySelector("img");
  if (figure && desk) {
    const original = desk.getAttribute("src");
    if (original?.endsWith("/Uses-Setup-5-Nov.jpeg")) {
      desk.setAttribute("src", "/uses/desk.webp");
      desk.setAttribute("width", "1560");
      desk.setAttribute("height", "1554");
    }
    if (original) {
      const link = parse(
        '<a aria-label="View full desk setup" aria-haspopup="dialog"></a>',
      ).firstElementChild!;
      link.setAttribute("href", desk.getAttribute("src")!);
      link.appendChild(desk);
      figure.set_content(link);
    }
  }

  for (const list of root.querySelectorAll("ul")) {
    const id = list.previousElementSibling?.id ?? "";
    list.classList.add("gear-list");
    for (const item of list.children) {
      const name = item.firstElementChild;
      if (!name || !["A", "STRONG"].includes(name.tagName)) continue;
      const key = name.text.trim();
      const file = artwork[key];
      const label = name.outerHTML;
      name.remove();
      const detail = item.innerHTML.replace(/^\s*[-–—]\s*/, "");
      const photo = photos.has(file);
      if (photo) item.classList.add("product");
      if (file === "mac.webp") item.classList.add("machine");
      const icon = file
        ? `<img alt="" class="${mono.has(file) ? "mono" : ""}" loading="lazy" src="/uses/${file}">`
        : ["terminal--shell", "cli-tools"].includes(id)
          ? '<span class="shell" aria-hidden="true">&gt;_</span>'
          : "";
      item.set_content(
        `${icon}<div><div class="gear-name">${label}</div><div class="gear-detail">${detail}</div></div>`,
      );
    }
    if (list.querySelector(".product")) list.classList.add("products");
  }

  const computers = root.querySelector("#computers--display");
  const machines = computers?.nextElementSibling;
  if (figure && computers && machines?.tagName === "UL") {
    figure.remove();
    computers.insertAdjacentHTML(
      "beforebegin",
      `<div class="desk-layout">${figure.outerHTML}<div>${computers.outerHTML}${machines.outerHTML}</div></div>`,
    );
    computers.remove();
    machines.remove();
  }

  const history = root.querySelector("#previous-phones");
  const phones = history?.nextElementSibling;
  if (history && phones?.tagName === "UL") {
    history.insertAdjacentHTML(
      "beforebegin",
      `<details id="previous-phones"><summary>${history.innerHTML}</summary>${phones.outerHTML}</details>`,
    );
    history.remove();
    phones.remove();
  }
  return { sections, html: root.innerHTML };
}
