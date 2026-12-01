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
    window.ZenithDemo = { cycleNotch, reduced };

    const hero = document.querySelector('[data-demo="hero"] [data-notch]');
    cycleNotch(hero, [
      { text: "Cursor · 思考中", state: "thinking" },
      { text: "Cursor · 跑工具", state: "tool" },
      { text: "WorkBuddy · 完成", state: "done" },
      { text: "WorkBuddy · 等你审批", state: "wait" },
    ], 2400);

    const observe = document.querySelector('[data-demo="observe"] [data-notch]');
    cycleNotch(observe, [
      { text: "Cursor · 思考中", state: "thinking" },
      { text: "WorkBuddy · 跑工具", state: "tool" },
      { text: "DeepSeek · 完成", state: "done" },
    ], 2200);

    const jumpStage = document.querySelector('[data-demo="jump"]');
    if (jumpStage) {
      jumpStage.dataset.active = "true";
    }
  });
})();
