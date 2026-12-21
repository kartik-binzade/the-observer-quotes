(() => {
  "use strict";

  const frame = document.getElementById("frame");
  const buttons = [...document.querySelectorAll("[data-format]")];
  const status = document.getElementById("export-status");
  const editors = [...document.querySelectorAll('[contenteditable="true"]')];
  const html2canvasUrl = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";

  let html2canvasPromise;

  function setStatus(message) {
    status.textContent = message;
  }

  function loadHtml2Canvas() {
    if (window.html2canvas) return Promise.resolve(window.html2canvas);
    if (html2canvasPromise) return html2canvasPromise;

    html2canvasPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = html2canvasUrl;
      script.async = true;
      script.onload = () => {
        if (window.html2canvas) resolve(window.html2canvas);
        else reject(new Error("The image export library did not initialize."));
      };
      script.onerror = () => reject(new Error("The image export library could not be loaded."));
      document.head.appendChild(script);
    }).catch((error) => {
      html2canvasPromise = undefined;
      throw error;
    });

    return html2canvasPromise;
  }

  function selectionInside(element) {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    const range = selection.getRangeAt(0);
    return element.contains(range.commonAncestorContainer) ? { selection, range } : null;
  }

  function insertPlainText(element, text) {
    const current = selectionInside(element);
    const range = current?.range ?? document.createRange();

    if (!current) {
      range.selectNodeContents(element);
      range.collapse(false);
    }

    range.deleteContents();
    const textNode = document.createTextNode(text);
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    range.collapse(true);

    const selection = current?.selection ?? window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  editors.forEach((editor) => {
    editor.addEventListener("beforeinput", (event) => {
      if (editor.dataset.editor === "quote" &&
          (event.inputType === "insertParagraph" || event.inputType === "insertLineBreak")) {
        event.preventDefault();
        insertPlainText(editor, "\n");
      }
    });

    editor.addEventListener("keydown", (event) => {
      if (editor.dataset.editor === "author" && event.key === "Enter") {
        event.preventDefault();
        editor.blur();
      }
    });

    editor.addEventListener("paste", (event) => {
      event.preventDefault();
      const text = event.clipboardData?.getData("text/plain");
      if (typeof text === "string") insertPlainText(editor, text.replace(/\r\n?/g, "\n"));
    });
  });

  function waitForImages(root) {
    const images = [...root.querySelectorAll("img")];
    return Promise.all(images.map(async (image) => {
      if (image.complete && image.naturalWidth > 0) return;
      if (typeof image.decode === "function") {
        try {
          await image.decode();
          return;
        } catch {
          // The card has a CSS fallback background when its optional photo is unavailable.
        }
      }
      if (!image.complete) {
        await new Promise((resolve) => {
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener("error", resolve, { once: true });
        });
      }
    }));
  }

  function canvasToBlob(canvas, mimeType, quality) {
    return new Promise((resolve, reject) => {
      if (typeof canvas.toBlob !== "function") {
        try {
          const dataUrl = canvas.toDataURL(mimeType, quality);
          fetch(dataUrl).then((result) => result.blob()).then(resolve, reject);
        } catch (error) {
          reject(error);
        }
        return;
      }

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("The browser could not create the image file."));
      }, mimeType, quality);
    });
  }

  async function downloadCard(format, button) {
    const originalLabel = button.textContent;
    buttons.forEach((item) => { item.disabled = true; });
    button.textContent = "Preparing…";
    setStatus("Preparing your quote card.");

    try {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();

      const render = await loadHtml2Canvas();
      if (document.fonts?.ready) await document.fonts.ready;
      await waitForImages(frame);

      const background = getComputedStyle(document.documentElement)
        .getPropertyValue("--background").trim() || "#0e1114";

      const canvas = await render(frame, {
        scale: 3,
        useCORS: true,
        backgroundColor: background,
        logging: false,
      });

      const mimeType = format === "jpg" ? "image/jpeg" : "image/png";
      const blob = await canvasToBlob(canvas, mimeType, 0.94);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "the-observer-quote." + format;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setStatus(format.toUpperCase() + " image created successfully.");
    } catch (error) {
      console.error("Quote card export failed:", error);
      setStatus("Export failed. Check your connection and try again.");
    } finally {
      buttons.forEach((item) => { item.disabled = false; });
      button.textContent = originalLabel;
    }
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => downloadCard(button.dataset.format, button));
  });
})();