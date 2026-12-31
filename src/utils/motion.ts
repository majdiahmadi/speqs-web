// Pixel velocities are measured over recent movement, not the whole gesture.
export function gesture(x: number, y: number, time: number) {
  let last = { x, y, time };
  let vx = 0,
    vy = 0;
  return (nextX: number, nextY: number, now: number) => {
    const dt = now - last.time;
    if (dt > 90) vx = vy = 0;
    else if (dt > 0 && (nextX !== last.x || nextY !== last.y)) {
      const weight = Math.min(1, dt / 24);
      vx += weight * ((nextX - last.x) / dt - vx);
      vy += weight * ((nextY - last.y) / dt - vy);
    }
    last = { x: nextX, y: nextY, time: now };
    return { dx: nextX - x, dy: nextY - y, vx, vy };
  };
}

export function committed(distance: number, speed: number, threshold: number) {
  return (
    distance >= 24 &&
    distance + Math.max(-1.5, Math.min(speed, 1.5)) * 80 >= threshold
  );
}

export function motionAllowed() {
  return (
    typeof Element.prototype.animate === 'function' &&
    matchMedia('(prefers-reduced-motion: no-preference)').matches
  );
}

// Sample a critically damped spring, with initial velocity in travel lengths/ms.
// Clamping the projected velocity prevents the panel crossing its resting edge.
export function spring(duration: number, speed = 0) {
  if (!CSS.supports('animation-timing-function', 'linear(0, 1)'))
    return 'cubic-bezier(.2,.78,.25,1)';
  const v = Math.max(0, Math.min(8, speed * duration));
  const samples = Array.from({ length: 31 }, (_, i) => {
    const t = i / 30;
    return i === 30
      ? 1
      : +(1 - (1 + (8 - v) * t) * Math.exp(-8 * t)).toFixed(5);
  });
  return 'linear(' + samples.join(',') + ')';
}

const active = new WeakMap<HTMLDialogElement, Animation>();
const origins = new WeakMap<HTMLDialogElement, HTMLElement>();

function stop(panel: HTMLDialogElement) {
  active.get(panel)?.cancel();
  active.delete(panel);
  delete panel.dataset.leaving;
}

function travel(panel: HTMLDialogElement, closing: boolean) {
  const sheet =
    panel.matches('.mobile-sheet') && matchMedia('(max-width: 760px)').matches;
  const trigger = origins.get(panel)?.getBoundingClientRect();
  const photo = panel.matches('.photo-dialog');
  const detail = panel.matches('.staff-dialog, .post-viewer, .photo-dialog');
  if (sheet && (!detail || (closing && panel.classList.contains('dragging')))) {
    return 'translateY(100%)';
  }
  if (
    detail &&
    trigger &&
    trigger.width &&
    trigger.bottom > 0 &&
    trigger.top < innerHeight
  ) {
    const x = trigger.left + trigger.width / 2 - innerWidth / 2;
    const y =
      trigger.top +
      trigger.height / 2 -
      (sheet ? innerHeight - panel.offsetHeight / 2 : innerHeight / 2);
    const scale = Math.min(
      0.88,
      Math.max(photo ? 0.12 : 0.47, (trigger.width / panel.offsetWidth) * 0.78),
    );
    return 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
  }
  return sheet ? 'translateY(100%)' : 'translateY(12px) scale(.97)';
}

function play(
  panel: HTMLDialogElement,
  from: Keyframe,
  to: Keyframe,
  duration: number,
  velocity = 0,
  finish?: () => void,
) {
  const animation = panel.animate([from, to], {
    fill: 'forwards',
    duration,
    easing: spring(duration, velocity),
  });
  active.set(panel, animation);
  animation.onfinish = () => {
    if (active.get(panel) !== animation) return;
    active.delete(panel);
    finish?.();
    animation.cancel();
  };
}

export function present(panel: HTMLDialogElement | null) {
  if (!panel || panel.open) return;
  stop(panel);
  const trigger = document.activeElement;
  if (
    trigger instanceof HTMLElement &&
    trigger.matches('button[aria-haspopup="dialog"], .subject-btn')
  )
    origins.set(panel, trigger);
  else origins.delete(panel);
  panel.showModal();
  if (motionAllowed())
    play(
      panel,
      { transform: travel(panel, false), opacity: 0.15 },
      { transform: 'none', opacity: 1 },
      320,
    );
}

function freeze(panel: HTMLDialogElement) {
  const style = getComputedStyle(panel);
  const state = { transform: style.transform, opacity: style.opacity };
  stop(panel);
  return state;
}

export function dismiss(panel: HTMLDialogElement | null, speed = 0) {
  if (!panel?.open || panel.dataset.leaving) return;
  if (!motionAllowed()) {
    stop(panel);
    panel.style.removeProperty('transform');
    panel.classList.remove('dragging');
    return panel.close();
  }
  const from = freeze(panel);
  const target = travel(panel, true);
  const remaining = Math.max(
    1,
    panel.getBoundingClientRect().height -
      new DOMMatrix(from.transform === 'none' ? undefined : from.transform).m42,
  );
  panel.style.removeProperty('transform');
  panel.classList.remove('dragging');
  panel.dataset.leaving = 'true';
  play(
    panel,
    from,
    { transform: target, opacity: 0 },
    210,
    speed / remaining,
    () => {
      delete panel.dataset.leaving;
      panel.close();
    },
  );
}

function restore(panel: HTMLDialogElement) {
  const from = freeze(panel);
  panel.style.removeProperty('transform');
  panel.classList.remove('dragging');
  if (panel.open && motionAllowed())
    play(panel, from, { transform: 'none', opacity: 1 }, 260);
}

function interrupt(event: { currentTarget: HTMLDialogElement }) {
  if (event.currentTarget.dataset.leaving) restore(event.currentTarget);
}

export const panelEvents = {
  onCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    dismiss(event.currentTarget);
  },
  onPointerDownCapture: interrupt,
  onKeyDownCapture(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Escape') interrupt(event);
  },
  onCloseCapture(event: React.SyntheticEvent<HTMLDialogElement>) {
    const panel = event.currentTarget;
    if (panel !== event.target || panel.open) return;
    stop(panel);
    panel.style.removeProperty('transform');
    panel.classList.remove('dragging');
    origins.delete(panel);
  },
};

export function takeSheet(panel: HTMLDialogElement) {
  const top = panel.getBoundingClientRect().top;
  stop(panel);
  const offset = Math.max(0, top - panel.getBoundingClientRect().top);
  panel.classList.add('dragging');
  panel.style.transform = 'translateY(' + offset + 'px)';
  return offset;
}

export function releaseSheet(
  panel: HTMLDialogElement,
  distance: number,
  speed: number,
) {
  if (
    committed(
      distance,
      speed,
      Math.min(120, Math.max(72, panel.offsetHeight * 0.18)),
    )
  )
    dismiss(panel, speed);
  else restore(panel);
}
