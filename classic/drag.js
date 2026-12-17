/**
 * Pointer-based placement for mouse, pen and touch.
 *
 * attachDrag({ root: document, canDrag: editable, onPlace: place })
 * returns { cancel, destroy }. Call cancel() before changing rounds or phases.
 *
 * Expected DOM:
 *   .object-card[data-item] containing .object-art, .object-name and side buttons
 *   .pan-object[data-item] containing .object-art
 *   .pan-drop[data-side="left"|"right"]
 *
 * Add touch-action:none to .object-card > .object-art, .drag-grip and
 * .pan-object. Keep it OFF the whole shelf/page, so touch scrolling still works.
 * Existing Left/Right buttons remain the keyboard and no-drag alternative.
 *
 * Optional getArtwork(itemId, source) may return an SVG Element or trusted SVG
 * markup. By default the module clones the source's own inline SVG.
 */
export function attachDrag({ root = document, canDrag = () => true, onPlace, getArtwork } = {}) {
  if (typeof onPlace !== 'function') throw new TypeError('attachDrag needs an onPlace function.');

  const doc = root.nodeType === 9 ? root : root.ownerDocument;
  const view = doc.defaultView;
  const sourceSelector = '.object-card[data-item], .pan-object[data-item]';
  const threshold = 6;
  let active = null;
  let suppressClick = null;
  let frame = 0;
  let destroyed = false;

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  function allowed() {
    return !destroyed && Boolean(canDrag());
  }

  function pans() {
    return [...root.querySelectorAll('.pan-drop[data-side]')].filter((pan) =>
      ['left', 'right'].includes(pan.dataset.side) && pan.getClientRects().length
    );
  }

  function panAt(x, y, pointerType) {
    const pad = pointerType === 'mouse' ? 18 : 25;
    let best = null;
    let nearest = Infinity;
    for (const pan of pans()) {
      const rect = pan.getBoundingClientRect();
      if (x < rect.left - pad || x > rect.right + pad ||
          y < rect.top - pad || y > rect.bottom + pad) continue;
      const distance = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2));
      if (distance < nearest) { best = pan; nearest = distance; }
    }
    return best;
  }

  function highlight(target) {
    for (const pan of pans()) pan.classList.toggle('drag-over', pan === target);
    if (active?.ghost) active.ghost.classList.toggle('over-pan', Boolean(target));
  }

  function objectName(source, id) {
    const ownName = source.querySelector('.object-name')?.textContent?.trim();
    if (ownName) return ownName;
    // Find the matching shelf card without interpolating a selector from an ID.
    const card = [...root.querySelectorAll('.object-card[data-item]')].find((item) => item.dataset.item === id);
    return card?.querySelector('.object-name')?.textContent?.trim() ||
      source.getAttribute('title')?.split(' · ')[0] || 'Object';
  }

  function makeArtwork(source, id) {
    const provided = getArtwork?.(id, source);
    let artwork = null;
    if (typeof provided === 'string') {
      const template = doc.createElement('template');
      template.innerHTML = provided;
      artwork = template.content.querySelector('svg');
    } else if (provided?.nodeType === 1) {
      artwork = provided.cloneNode(true);
    }
    if (!artwork) artwork = source.querySelector('svg')?.cloneNode(true);
    if (artwork) {
      artwork.setAttribute('aria-hidden', 'true');
      artwork.removeAttribute('id');
      artwork.style.width = '100%';
      artwork.style.height = 'auto';
      artwork.style.display = 'block';
    }
    return artwork;
  }

  function scrollParent(source) {
    for (let parent = source.parentElement; parent && parent !== doc.body; parent = parent.parentElement) {
      const overflow = view.getComputedStyle(parent).overflowY;
      if (/auto|scroll/.test(overflow) && parent.scrollHeight > parent.clientHeight + 1) return parent;
    }
    return doc.scrollingElement || doc.documentElement;
  }

  function startDragging(event) {
    const drag = active;
    if (!drag || drag.started || !allowed()) return;
    drag.started = true;
    drag.source.classList.add('drag-source');
    doc.body.classList.add('is-dragging');

    const ghost = doc.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    const width = drag.pointerType === 'mouse' ? 106 : 92;
    Object.assign(ghost.style, {
      position: 'fixed', left: '0', top: '0', width: `${width}px`,
      pointerEvents: 'none', zIndex: '10000', userSelect: 'none',
      willChange: 'transform', margin: '0',
    });
    const artwork = makeArtwork(drag.source, drag.id);
    if (artwork) ghost.append(artwork);
    const label = doc.createElement('span');
    label.className = 'drag-ghost-label';
    label.textContent = objectName(drag.source, drag.id);
    ghost.append(label);
    doc.body.append(ghost);
    drag.ghost = ghost;

    // Preserve the grab position within the illustration, with a small lift on
    // touch so the object is visible above the player's fingertip.
    const rect = (drag.source.querySelector('svg') || drag.source).getBoundingClientRect();
    const aspect = rect.width > 0 ? rect.height / rect.width : 80 / 96;
    drag.offsetX = clamp((drag.startX - rect.left) / (rect.width || 1), 0, 1) * width;
    drag.offsetY = clamp((drag.startY - rect.top) / (rect.height || 1), 0, 1) * width * aspect +
      (drag.pointerType === 'mouse' ? 0 : 22);
    drag.scroller = scrollParent(drag.source);
    drag.lastFrame = 0;
    updateGhost();
    frame = view.requestAnimationFrame(tick);
    if (event.cancelable) event.preventDefault();
  }

  function updateGhost() {
    if (!active?.ghost) return;
    active.ghost.style.transform = `translate3d(${active.x - active.offsetX}px, ${active.y - active.offsetY}px, 0) rotate(-4deg)`;
    active.target = panAt(active.x, active.y, active.pointerType);
    highlight(active.target);
  }

  function tick(time) {
    frame = 0;
    const drag = active;
    if (!drag?.started) return;
    if (!allowed() || !drag.source.isConnected) { cancel(); return; }
    const elapsed = drag.lastFrame ? Math.min(32, time - drag.lastFrame) : 16;
    drag.lastFrame = time;
    const scroller = drag.scroller;
    if (scroller) {
      const isPage = scroller === doc.scrollingElement || scroller === doc.documentElement || scroller === doc.body;
      const rect = isPage ? { top: 0, bottom: view.innerHeight } : scroller.getBoundingClientRect();
      const top = Math.max(0, rect.top);
      const bottom = Math.min(view.innerHeight, rect.bottom);
      const edge = 52;
      let speed = 0;
      if (drag.y < top + edge) speed = -clamp((top + edge - drag.y) / edge, 0, 1);
      else if (drag.y > bottom - edge) speed = clamp((drag.y - bottom + edge) / edge, 0, 1);
      if (speed) scroller.scrollTop += speed * elapsed * .62;
    }
    updateGhost();
    frame = view.requestAnimationFrame(tick);
  }

  function armClickSuppression(drag) {
    suppressClick = {
      x: drag.x, y: drag.y, id: drag.id, source: drag.source,
      until: view.performance.now() + 650,
    };
  }

  function cleanup() {
    const drag = active;
    active = null;
    if (frame) view.cancelAnimationFrame(frame);
    frame = 0;
    if (drag) {
      drag.source.classList.remove('drag-source');
      drag.ghost?.remove();
      try {
        if (drag.source.hasPointerCapture?.(drag.pointerId)) drag.source.releasePointerCapture(drag.pointerId);
      } catch { /* Source may have been replaced during a round transition. */ }
    }
    doc.body.classList.remove('is-dragging');
    for (const pan of root.querySelectorAll('.pan-drop.drag-over')) pan.classList.remove('drag-over');
    return drag;
  }

  function cancel() {
    const drag = active;
    if (drag?.started) armClickSuppression(drag);
    cleanup();
  }

  function onPointerDown(event) {
    if (event.isPrimary === false || (event.button !== undefined && event.button !== 0)) return;
    // A new physical gesture must not inherit suppression from the last drag.
    // The synthetic post-drag click has no new pointerdown and stays blocked.
    suppressClick = null;
    if (active || !allowed()) return;
    const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
    if (!target || target.closest('.side-button, .placement-controls, [data-no-drag]')) return;
    const source = target.closest(sourceSelector);
    if (!source || !root.contains(source) || source.disabled || source.getAttribute('aria-disabled') === 'true') return;
    // Touch must begin on art/a grip, leaving the rest of the card scrollable.
    if (event.pointerType !== 'mouse' && !target.closest('.object-art, .drag-grip, .pan-object')) return;
    active = {
      source, id: source.dataset.item, pointerId: event.pointerId,
      pointerType: event.pointerType || 'mouse',
      startX: event.clientX, startY: event.clientY,
      x: event.clientX, y: event.clientY, started: false, ghost: null,
    };
    try { source.setPointerCapture(event.pointerId); } catch { /* Document listeners remain a fallback. */ }
  }

  function onPointerMove(event) {
    const drag = active;
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!allowed()) { cancel(); return; }
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.started && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) >= threshold) startDragging(event);
    if (drag.started) {
      if (event.cancelable) event.preventDefault();
      updateGhost();
    }
  }

  function onPointerUp(event) {
    const drag = active;
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    const target = drag.started && allowed() ? panAt(drag.x, drag.y, drag.pointerType) : null;
    if (drag.started) {
      armClickSuppression(drag);
      if (event.cancelable) event.preventDefault();
    }
    cleanup();
    // Cleanup happens first: onPlace may replace the source node/pan contents.
    if (target && allowed()) onPlace(drag.id, target.dataset.side);
  }

  function onPointerCancel(event) {
    if (active && event.pointerId === active.pointerId) cancel();
  }

  function onClick(event) {
    const suppressed = suppressClick;
    if (!suppressed || event.detail === 0) return; // Never swallow keyboard activation.
    if (view.performance.now() > suppressed.until) { suppressClick = null; return; }
    const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
    const sameItem = target?.closest(sourceSelector)?.dataset.item === suppressed.id;
    const samePosition = Math.hypot(event.clientX - suppressed.x, event.clientY - suppressed.y) <= 36;
    if (sameItem || samePosition || suppressed.source.contains(target)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = null;
    }
  }

  function onNativeDrag(event) {
    if (event.target?.closest?.(sourceSelector)) event.preventDefault();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && active) { event.preventDefault(); cancel(); }
  }

  const pointerOptions = { passive: false };
  root.addEventListener('pointerdown', onPointerDown, pointerOptions);
  doc.addEventListener('pointermove', onPointerMove, pointerOptions);
  doc.addEventListener('pointerup', onPointerUp, pointerOptions);
  doc.addEventListener('pointercancel', onPointerCancel, pointerOptions);
  doc.addEventListener('lostpointercapture', onPointerCancel, true);
  doc.addEventListener('click', onClick, true);
  root.addEventListener('dragstart', onNativeDrag, true);
  doc.addEventListener('keydown', onKeyDown);
  view.addEventListener('blur', cancel);
  view.addEventListener('resize', cancel);

  return {
    cancel,
    destroy() {
      cancel();
      destroyed = true;
      suppressClick = null;
      root.removeEventListener('pointerdown', onPointerDown, pointerOptions);
      doc.removeEventListener('pointermove', onPointerMove, pointerOptions);
      doc.removeEventListener('pointerup', onPointerUp, pointerOptions);
      doc.removeEventListener('pointercancel', onPointerCancel, pointerOptions);
      doc.removeEventListener('lostpointercapture', onPointerCancel, true);
      doc.removeEventListener('click', onClick, true);
      root.removeEventListener('dragstart', onNativeDrag, true);
      doc.removeEventListener('keydown', onKeyDown);
      view.removeEventListener('blur', cancel);
      view.removeEventListener('resize', cancel);
    },
  };
}
