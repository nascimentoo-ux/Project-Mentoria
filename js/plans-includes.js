const DESKTOP = 980;
const ORIG_MAX = 920;
const MIN_GAP = 12;

function textRect(el) {
  const texts = [...el.childNodes].filter((node) => node.nodeType === 3 && node.textContent.trim());
  const range = document.createRange();
  range.setStart(texts[0], 0);
  range.setEnd(texts[texts.length - 1], texts[texts.length - 1].textContent.length);
  return range.getBoundingClientRect();
}

function clearInline(strip, kicker, list, items) {
  strip.style.width = "";
  strip.style.maxWidth = "";
  strip.style.marginLeft = "";
  strip.style.marginRight = "";
  strip.style.paddingLeft = "";
  strip.style.paddingRight = "";
  kicker.style.transform = "";
  list.style.position = "";
  list.style.height = "";
  items.forEach((item) => {
    item.style.position = "";
    item.style.left = "";
    item.style.top = "";
    item.style.order = "";
    item.style.transform = "";
    item.style.margin = "";
  });
}

function originalAnchor(strip) {
  const container = strip.closest(".container");
  const rect = container.getBoundingClientRect();
  const style = getComputedStyle(container);
  const contentLeft = rect.left + parseFloat(style.paddingLeft);
  const contentRight = rect.right - parseFloat(style.paddingRight);
  const contentWidth = contentRight - contentLeft;
  const width = Math.min(ORIG_MAX, contentWidth);
  const left = contentLeft + (contentWidth - width) / 2;
  return { left, right: left + width, width, center: left + width / 2, contentLeft };
}

function placeItem(item, left, listLeft) {
  item.style.position = "absolute";
  item.style.top = "0";
  item.style.left = `${left - listLeft}px`;
  item.style.transform = "none";
  item.style.margin = "0";
}

export function initPlansIncludes() {
  const strip = document.querySelector(".plans-includes");
  const kicker = document.querySelector(".plans-includes-kicker");
  const list = document.querySelector(".plans-includes-list");
  if (!strip || !kicker || !list) return;
  const items = [...list.querySelectorAll("li")];
  if (items.length !== 3) return;

  const layout = () => {
    clearInline(strip, kicker, list, items);
    if (window.innerWidth < DESKTOP) return;

    const anchor = originalAnchor(strip);
    const inset = parseFloat(getComputedStyle(strip).paddingLeft);
    const border = parseFloat(getComputedStyle(strip).borderLeftWidth) || 0;
    const boxes = items.map((item) => item.getBoundingClientRect());
    const texts = items.map(textRect);
    const checkPad = parseFloat(getComputedStyle(items[0]).paddingLeft);
    const rowHeight = Math.max(...boxes.map((box) => box.height));
    const center = anchor.center;

    strip.style.width = `${anchor.width}px`;
    strip.style.maxWidth = "none";
    strip.style.marginLeft = "auto";
    strip.style.marginRight = "auto";

    const listRect = list.getBoundingClientRect();
    list.style.position = "relative";
    list.style.height = `${rowHeight}px`;

    // Desktop: Anamnese, Vídeos de execução, Treino 100% individualizado no App.
    const leftItem = items[0];
    const rightItem = items[1];
    const midItem = items[2];
    const midTextLeft = center - texts[2].width / 2;
    const midBoxLeft = midTextLeft - checkPad;
    const midTextRight = center + texts[2].width / 2;

    const stripBox = strip.getBoundingClientRect();
    const innerLeft = stripBox.left + border + inset;
    const innerRight = stripBox.right - border - inset;
    const gapLeft = midBoxLeft - boxes[0].width - innerLeft;
    const gapRight = innerRight - boxes[1].width - midTextRight;
    const gap = Math.max(MIN_GAP, Math.min(gapLeft, gapRight));

    const leftBoxLeft = midBoxLeft - gap - boxes[0].width;
    const rightBoxLeft = midTextRight + gap;

    placeItem(leftItem, leftBoxLeft, listRect.left);
    placeItem(midItem, midBoxLeft, listRect.left);
    placeItem(rightItem, rightBoxLeft, listRect.left);
  };

  layout();
  window.addEventListener("resize", layout);
  if (document.fonts?.ready) document.fonts.ready.then(layout);
}
