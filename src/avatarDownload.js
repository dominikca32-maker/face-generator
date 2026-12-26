/**
 * @param {string} svg
 * @param {string} [filename]
 */
export function downloadSvg(svg, filename = "avatar.svg") {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  triggerDownload(blob, filename);
}

/**
 * @param {string} svgDataUri
 * @param {string} [filename]
 * @returns {Promise<void>}
 */
export async function downloadPng(svgDataUri, filename = "avatar.png") {
  const pngBlob = await svgDataUriToPngBlob(svgDataUri);
  triggerDownload(pngBlob, filename);
}

/**
 * @param {string} svgDataUri
 * @returns {Promise<Blob>}
 */
export function svgDataUriToPngBlob(svgDataUri) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth || 256;
      canvas.height = image.naturalHeight || 256;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Canvas context unavailable"));
        return;
      }
      context.drawImage(image, 0, 0);
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("PNG export failed"));
          return;
        }
        resolve(blob);
      }, "image/png");
    };
    image.onerror = () => reject(new Error("PNG export failed"));
    image.src = svgDataUri;
  });
}

/** @param {Blob} blob @param {string} filename */
function triggerDownload(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}
