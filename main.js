(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function cycleNotch(root, frames, intervalMs) {
    if (!root || !frames.length) return;
    const label = root.querySelector("[data-notch-label]");
    const pill = root.querySelector("[data-notch-pill]");
    if (!label) return;

    if (reduced) {
      const last = frames[frames.length - 1];
      label.textContent = last.text;
      if (pill) pill.dataset.state = last.state;
      root.dataset.state = last.state;
      return;
    }

    let i = 0;
    const apply = () => {
      const frame = frames[i % frames.length];
      label.textContent = frame.text;
      if (pill) pill.dataset.state = frame.state;
      root.dataset.state = frame.state;
      i += 1;
    };
    apply();
    window.setInterval(apply, intervalMs);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.dataset.motion = reduced ? "reduce" : "ok";
    // Stages wired in later tasks via data-demo attributes
    window.ZenithDemo = { cycleNotch, reduced };
  });
})();
