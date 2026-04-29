export const loadFonts = async () => {
  const fontLink = document.createElement("link");
  fontLink.href =
    "https://fonts.googleapis.com/css2?family=Fira+Code:wght@300;400;600;700&family=Space+Grotesk:wght@300;400;700&display=swap";
  fontLink.rel = "stylesheet";
  document.head.appendChild(fontLink);

  // Wait for fonts to load
  if (document.fonts) {
    await document.fonts.ready;
  } else {
    await new Promise((r) => setTimeout(r, 1500));
  }
};
