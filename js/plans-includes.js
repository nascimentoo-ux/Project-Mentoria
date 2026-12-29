const DESKTOP = 980;
const ORIG_MAX = 920;
const BASE_WIDE = 1047;
const EDGE = 8;
const MIN_GAP = 8;
const MIN_INSET = 6;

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
    const boxes = items.map((item) => item.getBoundingClientRect());
    const texts = items.map(textRect);
    const checkPad = parseFloat(getComputedStyle(items[0]).paddingLeft);
    const rowHeight = Math.max(...boxes.map((box) => box.height));
    const center = anchor.center;

    const midTextLeft = center - texts[1].width / 2;
    const midBoxLeft = midTextLeft - checkPad;
    const border = parseFloat(getComputedStyle(strip).borderRightWidth) || 0;
    const videoLeft = anchor.right - border - inset - boxes[2].width;
    const gap = videoLeft - (center + texts[1].width / 2);
    const equalLeft = midBoxLeft - gap - boxes[0].width;

    const neededLeft = equalLeft - inset - border;
    const neededWidth = Math.max(BASE_WIDE, Math.ceil((center - neededLeft) * 2));
    const wideFits = neededWidth <= window.innerWidth - EDGE * 2;
    const width = wideFits ? neededWidth : anchor.width;
    const stripLeft = center - width / 2;
    const stripRight = center + width / 2;

    strip.style.width = `${width}px`;
    strip.style.maxWidth = "none";
    strip.style.marginLeft = `${stripLeft - anchor.contentLeft}px`;
    strip.style.marginRight = "auto";

    const kickerRect = kicker.getBoundingClientRect();
    kicker.style.transform = `translateX(${center - (kickerRect.left + kickerRect.right) / 2}px)`;

    const listRect = list.getBoundingClientRect();
    list.style.position = "relative";
    list.style.height = `${rowHeight}px`;

    const edgeLeft = stripLeft + inset;
    let leftBoxLeft = equalLeft >= edgeLeft - 0.5 ? equalLeft : edgeLeft;
    const maxLeft = midBoxLeft - MIN_GAP - boxes[0].width;
    if (leftBoxLeft > maxLeft) leftBoxLeft = Math.max(stripLeft + MIN_INSET, maxLeft);

    let placedVideoLeft = videoLeft;
    if (placedVideoLeft + boxes[2].width > stripRight - MIN_INSET) {
      placedVideoLeft = stripRight - inset - boxes[2].width;
    }

    placeItem(items[0], leftBoxLeft, listRect.left);
    placeItem(items[1], midBoxLeft, listRect.left);
    placeItem(items[2], placedVideoLeft, listRect.left);
  };

  layout();
  window.addEventListener("resize", layout);
  if (document.fonts?.ready) document.fonts.ready.then(layout);
}
