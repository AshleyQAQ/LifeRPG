import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto";

window.scrollTo = () => undefined;

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

if (typeof SVGElement !== "undefined") {
  const svgProto = SVGElement.prototype as unknown as {
    getBBox?: () => {
      x: number;
      y: number;
      width: number;
      height: number;
      bottom: number;
      left: number;
      right: number;
      top: number;
      toJSON: () => string;
    };
  };
  if (!svgProto.getBBox) {
    svgProto.getBBox = () => ({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      bottom: 0,
      left: 0,
      right: 0,
      top: 0,
      toJSON: () => "",
    });
  }
}

const targetClasses = [
  typeof window !== "undefined" ? window.UIEvent : null,
  typeof UIEvent !== "undefined" ? UIEvent : null,
].filter(Boolean);

for (const cls of targetClasses) {
  if (!cls) continue;
  const desc = Object.getOwnPropertyDescriptor(cls.prototype, "view");
  if (desc?.get) {
    const origGet = desc.get;
    Object.defineProperty(cls.prototype, "view", {
      get() {
        return origGet.call(this) || window;
      },
      configurable: true,
    });
  }
}
