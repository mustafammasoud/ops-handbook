// Reusable reorder helper: pointer drag (mouse + touch) on a grip handle, plus
// "Earlier" / "Later" text buttons as a fallback. Works on any container whose
// direct children are the items. Calls onChange(ids) after every change.
// Usage: makeSortable(container, { handle: '.grip', onChange: (ids) => save(ids) })
export interface SortOpts { handle: string; earlier?: string; later?: string; onChange: (ids: string[]) => void; }

export function makeSortable(box: HTMLElement, o: SortOpts): () => void {
  const items = () => [...box.children].filter((c) => (c as HTMLElement).dataset.id) as HTMLElement[];
  const emit = () => o.onChange(items().map((i) => i.dataset.id!));

  const down = (e: PointerEvent) => {
    const h = (e.target as HTMLElement).closest(o.handle) as HTMLElement | null;
    if (!h || !box.contains(h)) return;
    const el = h.closest('[data-id]') as HTMLElement | null;
    if (!el || el.parentElement !== box) return;
    e.preventDefault();
    el.classList.add('is-dragging');
    box.classList.add('is-sorting');
    const move = (m: PointerEvent) => {
      const dx = m.clientX, dy = m.clientY;
      // find the item under the pointer (other than the dragged one) and swap around it
      const over = items().find((i) => {
        if (i === el) return false;
        const r = i.getBoundingClientRect();
        return dx >= r.left && dx <= r.right && dy >= r.top && dy <= r.bottom;
      });
      if (!over) return;
      const r = over.getBoundingClientRect();
      const before = items().indexOf(el) > items().indexOf(over);
      // only swap once the pointer passes the middle of the target (avoids flicker)
      const er = el.getBoundingClientRect();
      const sameRow = Math.abs(er.top - r.top) < r.height / 2; // grid row: compare along x, else along y
      const mid = sameRow ? r.left + r.width / 2 : r.top + r.height / 2;
      const pos = sameRow ? dx : dy;
      if (before ? pos < mid : pos > mid) box.insertBefore(el, before ? over : over.nextSibling);
    };
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      el.classList.remove('is-dragging'); box.classList.remove('is-sorting');
      emit();
    };
    // listen on window: moving the item in the DOM would drop pointer capture on the handle
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };

  const click = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest('[data-move]') as HTMLElement | null;
    if (!b || !box.contains(b)) return;
    const el = b.closest('[data-id]') as HTMLElement | null;
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.move === 'earlier' && el.previousElementSibling) box.insertBefore(el, el.previousElementSibling);
    else if (b.dataset.move === 'later' && el.nextElementSibling) box.insertBefore(el.nextElementSibling, el);
    else if (b.dataset.move === 'first') box.insertBefore(el, box.firstElementChild);
    else if (b.dataset.move === 'last') box.appendChild(el);
    emit();
    b.focus();
  };

  box.addEventListener('pointerdown', down);
  box.addEventListener('click', click, true);
  return () => { box.removeEventListener('pointerdown', down); box.removeEventListener('click', click, true); };
}

/** A grip made of dots plus text move buttons, no arrow icons. */
export function reorderControls(): HTMLElement {
  const w = document.createElement('span');
  w.className = 'ro-ctl';
  w.innerHTML = '<span class="ro-grip" role="img" aria-label="Drag to move" title="Drag to move"><i></i><i></i><i></i><i></i><i></i><i></i></span>' +
    '<button type="button" class="ro-btn" data-move="first" title="Move to the start">First</button>' +
    '<button type="button" class="ro-btn" data-move="earlier" title="Move one place earlier">Earlier</button>' +
    '<button type="button" class="ro-btn" data-move="later" title="Move one place later">Later</button>' +
    '<button type="button" class="ro-btn" data-move="last" title="Move to the end">Last</button>';
  return w;
}

export const REORDER_CSS = `
.ro-ctl { display: none; align-items: center; gap: 6px; flex-wrap: wrap; }
.is-reorder .ro-ctl { display: flex; }
.ro-grip { display: grid; grid-template-columns: repeat(2, 5px); gap: 4px; padding: 8px 9px; border-radius: 10px; background: var(--c-accent-soft); cursor: grab; touch-action: none; }
.ro-grip i { width: 5px; height: 5px; border-radius: 50%; background: var(--c-accent-ink); display: block; }
.ro-grip:active { cursor: grabbing; }
.ro-btn { font: inherit; font-size: 11.5px; font-weight: 700; padding: 3px 10px; border-radius: 99px; border: 1.5px solid var(--c-border); background: var(--c-surface); color: var(--c-text); cursor: pointer; }
.ro-btn:hover { border-color: var(--c-accent); }
.is-dragging { opacity: .55; outline: 2px dashed var(--c-accent); outline-offset: 3px; z-index: 6; }
.is-sorting { user-select: none; }
`;
