/** While `overlay` covers the page, nothing behind it can be tapped, tabbed to or read out. */
export function hideRestOfPage(overlay: HTMLElement, hide: boolean) {
  for (let node = overlay; node !== document.body; node = node.parentElement!)
    for (const other of node.parentElement!.children)
      if (other !== node && other instanceof HTMLElement) other.inert = hide;
}
