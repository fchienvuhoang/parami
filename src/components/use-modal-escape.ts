import { useEffect, useEffectEvent } from "react";

const openModals: Array<() => void> = [];

function handleEscape(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented || event.isComposing || event.repeat) return;
  if (document.querySelector("dialog[open]")) return;

  event.preventDefault();
  openModals.at(-1)?.();
}

export function useModalEscape(onClose: () => void) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const dismiss = () => close();
    openModals.push(dismiss);
    window.addEventListener("keydown", handleEscape);
    return () => {
      openModals.splice(openModals.indexOf(dismiss), 1);
      if (!openModals.length) window.removeEventListener("keydown", handleEscape);
    };
  }, []);
}
