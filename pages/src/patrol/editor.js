import { allowed, plan } from "./route.js";
const SVG = "http://www.w3.org/2000/svg";
const point = (x, y) => [242 + x * 22, 260 - y * 22];
export function mountLive(root) {
  const episode = root.closest("[data-episode]"),
    body = episode.querySelector("omega-model-switch");
  const get = (name) => root.querySelector("[data-" + name + "]");
  const getStage = (name) => episode.querySelector("[data-" + name + "]");
  const en = root.dataset.lang === "en",
    t = (a, b) => (en ? a : b);
  const layout = JSON.parse(root.dataset.layout),
    names = JSON.parse(root.dataset.names),
    stops = [];
  const dock = layout.route.find((n) => n[0] === "dock");
  const svg = get("floor"),
    start = get("start-live"),
    stop = get("stop-live"),
    undo = get("undo"),
    liveAngle = get("live-angle");
  const camButtons = episode.querySelectorAll("[data-live-cam]");
  const presetButtons = root.querySelectorAll("[data-preset]");
  let active,
    course,
    currentEye = null,
    open = false;
  let openFromLink =
    new URLSearchParams(location.search).get("mode") === "live";
  const name = (id) => names[id] || t("Point ", "点位 ") + id.split("-")[1];
  const status = (s) => (get("status-live").textContent = s);
  function availability() {
    if (!root.dataset.manifest)
      return t(
        "Live weights are unavailable here. Recorded patrols are available.",
        "此版本未配置现场策略权重，可查看巡检回放。",
      );
    return "";
  }
  function getLiveEyeEl() {
    return getStage("eye");
  }
  function getPosterEl() {
    return getStage("poster");
  }
  function getSimTimeEl() {
    return getStage("sim-time");
  }
  function syncCamControls(val) {
    liveAngle.value = val;
    camButtons.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.liveCam === val)),
    );
    if (currentEye) {
      if (val === "top") currentEye.setPreset("top");
      else if (val === "chase") currentEye.setPreset("orbit");
    }
    const hint = getStage("orbit-hint");
    if (hint) {
      hint.textContent =
        val === "eye"
          ? t("25 Hz onboard head camera", "25 Hz 头部第一视角相机")
          : t("Drag to orbit · Scroll to zoom", "拖拽旋转视角 · 滚轮缩放");
    }
  }
  camButtons.forEach((btn) => {
    btn.onclick = () => syncCamControls(btn.dataset.liveCam);
  });
  liveAngle.onchange = () => syncCamControls(liveAngle.value);

  function bindOrbitGestures(canvas, eye) {
    let dragging = false,
      lastX = 0,
      lastY = 0;
    canvas.addEventListener("pointerdown", (e) => {
      if (liveAngle.value === "eye") return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging || liveAngle.value === "eye") return;
      const dx = e.clientX - lastX,
        dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      eye.orbit(-dx * 0.0075, dy * 0.006);
    });
    const endDrag = () => {
      dragging = false;
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener(
      "wheel",
      (e) => {
        if (liveAngle.value === "eye") return;
        e.preventDefault();
        eye.zoomBy(e.deltaY > 0 ? 1.08 : 0.92);
      },
      { passive: false },
    );
  }

  function resetView() {
    getStage("runtime").textContent = t("Route preview", "路线预览");
    get("measured").setAttribute("points", "");
    get("robot-marker").setAttribute("transform", "translate(242 260)");
    const st = getSimTimeEl();
    if (st) st.textContent = "0.00 s";
    const hEl = getStage("live-heading"),
      spEl = getStage("live-speed"),
      prEl = getStage("live-progress");
    if (hEl) hEl.textContent = "—";
    if (spEl) spEl.textContent = "—";
    if (prEl)
      prEl.textContent = stops.length
        ? stops.length + t(" stops queued", " 个站点待巡检")
        : t("Ready at dock", "充电区待命");
    const pst = getPosterEl();
    if (pst) pst.hidden = false;
  }
  function paintPlan() {
    const route = plan(stops, layout);
    const points = [dock, ...(route || [])].map((n) =>
      point(n[1], n[2]).join(","),
    );
    get("planned").setAttribute("points", points.join(" "));
    get("order").textContent = stops.length
      ? [name("dock"), ...stops.map((n) => name(n[0])), name("dock")].join(
          " → ",
        )
      : t("Choose your inspection stops", "选择巡检点");
    for (const pin of svg.querySelectorAll('[role="button"]')) {
      const order = stops.findIndex((n) => n[0] === pin.dataset.stationId);
      pin.setAttribute("aria-pressed", String(order >= 0));
      pin.querySelector(".ordinal").textContent =
        order >= 0 ? String(order + 1) : "";
    }
    get("custom").replaceChildren(
      ...stops
        .filter((n) => !names[n[0]])
        .map(([id, x, y]) => {
          const order = stops.findIndex((n) => n[0] === id);
          const g = document.createElementNS(SVG, "g"),
            c = document.createElementNS(SVG, "circle"),
            ord = document.createElementNS(SVG, "text"),
            label = document.createElementNS(SVG, "text");
          g.setAttribute("transform", "translate(" + point(x, y) + ")");
          g.setAttribute("class", "pin free-pin");
          g.setAttribute("data-station-id", id);
          g.setAttribute("role", "button");
          g.setAttribute("tabindex", "0");
          g.setAttribute("aria-pressed", "true");
          g.setAttribute("aria-label", name(id));
          c.setAttribute("class", "dot");
          c.setAttribute("r", "7.5");
          ord.setAttribute("class", "ordinal");
          ord.setAttribute("y", "3.4");
          ord.textContent = String(order + 1);
          label.setAttribute("y", "21");
          label.textContent = name(id);
          g.append(c, ord, label);
          return g;
        }),
    );
    undo.disabled = !stops.length || !!active;
    presetButtons.forEach((b) => (b.disabled = !!active));
    start.disabled =
      !stops.length ||
      !!active ||
      !route ||
      !root.dataset.manifest;
    stop.hidden = !active;
  }
  function applyPreset(kind) {
    if (active) return;
    stops.length = 0;
    if (kind === "full") {
      for (const id of ["inbound", "dispatch", "inventory"]) {
        const found = layout.route.find((n) => n[0] === id);
        if (found) stops.push(found);
      }
    } else if (kind === "express") {
      for (const id of ["dispatch", "inventory"]) {
        const found = layout.route.find((n) => n[0] === id);
        if (found) stops.push(found);
      }
    }
    resetView();
    paintPlan();
    status(
      availability() ||
        (stops.length
          ? t(
              "Preset route loaded. Click Start patrol to launch closed-loop simulation.",
              "预设巡检路线已就绪，点击“执行巡检”启动闭环仿真。",
            )
          : t(
              "Select stations or clear floor, in visit order.",
              "按顺序点选站点或通道空地。",
            )),
    );
  }
  presetButtons.forEach((btn) => {
    btn.onclick = () => applyPreset(btn.dataset.preset);
  });

  function edit(node) {
    if (active) return;
    const i = stops.findIndex((n) => n[0] === node[0]);
    if (i >= 0) stops.splice(i, 1);
    else {
      if (!allowed(node, layout.racks) || !plan([...stops, node], layout)) {
        status(
          t(
            "Choose a clear spot inside the patrol aisle.",
            "请选择巡检通道中的空地。",
          ),
        );
        return;
      }
      stops.push(node);
    }
    resetView();
    paintPlan();
    status(
      availability() ||
        t(
          "The robot will visit these stops in order, then return to dock.",
          "机器人将按此顺序停靠，再返回充电区。",
        ),
    );
  }
  svg.onclick = (e) => {
    if (active) return;
    const pin = e.target.closest("[data-station-id]");
    if (pin) {
      if (pin.dataset.stationId !== "dock") {
        const targetNode =
          layout.route.find((n) => n[0] === pin.dataset.stationId) ||
          stops.find((n) => n[0] === pin.dataset.stationId);
        if (targetNode) edit(targetNode);
      }
      return;
    }
    const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
    edit([
      "p-" +
        (1 +
          Math.max(
            0,
            ...stops
              .filter((n) => !names[n[0]])
              .map((n) => Number(n[0].slice(2))),
          )),
      Math.round(((pos.x - 242) / 22) * 10) / 10,
      Math.round(((260 - pos.y) / 22) * 10) / 10,
      1.2,
    ]);
  };
  svg.onkeydown = (e) => {
    if (e.target.matches('[role="button"]') && ["Enter", " "].includes(e.key)) {
      e.preventDefault();
      const id = e.target.dataset.stationId;
      const targetNode =
        layout.route.find((n) => n[0] === id) ||
        stops.find((n) => n[0] === id);
      if (targetNode) edit(targetNode);
    }
  };
  undo.onclick = () => {
    if (!active && stops.length) edit(stops.at(-1));
  };
  function changeMode(value) {
    open = value;
    if (!value) {
      active?.abort();
      resetView();
    } else {
      episode.querySelector("video").pause();
      status(
        availability() ||
          t(
            "Select stations or clear floor, in visit order.",
            "按顺序点选站点或通道空地。",
          ),
      );
    }
    episode.toggleAttribute("data-live-open", open);
    get("editor").hidden = !open;
    for (const [button, on] of [
      [get("design"), open],
      [get("recorded"), !open],
    ]) {
      button.setAttribute("aria-pressed", String(on));
      button.classList.toggle("selected", on);
    }
    paintPlan();
  }
  function syncBody() {
    active?.abort();
    root.dataset.manifest = root.dataset[body.value] || "";
    resetView();
    const pst = getPosterEl();
    if (pst)
      pst.src =
        body.value === "a3"
          ? "/OmegaPlayground/inspection/a3-start.webp"
          : "/OmegaPlayground/inspection/start.webp";
    if (open)
      status(
        availability() ||
          t("Route ready at dock.", "路线已保留，从充电区出发。"),
      );
    paintPlan();
    if (openFromLink) {
      openFromLink = false;
      changeMode(true);
    }
  }
  body.addEventListener("change", syncBody);
  customElements.whenDefined("omega-model-switch").then(syncBody);
  queueMicrotask(() => {
    if (customElements.get("omega-model-switch")) syncBody();
  });
  get("design").onclick = () => changeMode(true);
  get("recorded").onclick = () => changeMode(false);
  stop.onclick = () => active?.abort();
  const panel = episode.closest('[role="tabpanel"]');
  if (panel)
    new MutationObserver(() => {
      if (panel.hidden && open) changeMode(false);
    }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  async function releaseCourse() {
    const old = course;
    course = null;
    if (old) await old.dispose();
  }
  window.addEventListener("pagehide", () => {
    active?.abort();
    if (!active) void releaseCourse();
  });
  start.onclick = async () => {
    if (active || !stops.length) return;
    const controller = new AbortController(),
      { signal } = controller;
    active = controller;
    const route = plan(stops, layout),
      trail = [],
      worldTrail = [],
      plannedXY = [[0, 0], ...route.map((r) => [Number(r[1]), Number(r[2])])],
      editorCanvas = getLiveEyeEl();
    let sim,
      eye,
      releaseAfterRun = false;
    resetView();
    paintPlan();
    status(t("Loading robot policy and warehouse…", "正在加载机器人策略与仓库…"));
    try {
      const [{ loadCourse, startRun }, { makeEye }] = await Promise.all([
        import("./physics.js"),
        import("./eye.js"),
      ]);
      signal.throwIfAborted();
      if (course && course.cfg.body !== body.value) await releaseCourse();
      if (!course) course = await loadCourse(root.dataset.manifest, signal);
      signal.throwIfAborted();
      const canvas = editorCanvas.cloneNode(false);
      editorCanvas.replaceWith(canvas);
      eye = await makeEye(canvas, signal, course.cfg);
      currentEye = eye;
      syncCamControls(liveAngle.value);
      bindOrbitGestures(canvas, eye);
      signal.throwIfAborted();
      sim = startRun(course, route);
      getStage("runtime").textContent =
        body.value.toUpperCase() + " · MuJoCo 200 Hz · " + course.provider;
      let s = sim.state(),
        prevXY = s.xy,
        prevTime = s.time,
        lastNotice = "";
      const hEl = getStage("live-heading"),
        spEl = getStage("live-speed"),
        prEl = getStage("live-progress");
      while (true) {
        signal.throwIfAborted();
        worldTrail.push(s.xy);
        eye.setTrails?.(worldTrail, plannedXY);
        const camMode = liveAngle.value === "eye" ? "eye" : "chase";
        eye.draw(s, camMode);
        const pst = getPosterEl();
        if (pst) pst.hidden = true;
        const xy = point(...s.xy);
        trail.push(xy.map((n) => n.toFixed(2)).join(","));
        get("measured").setAttribute("points", trail.join(" "));
        get("robot-marker").setAttribute(
          "transform",
          "translate(" + xy + ") rotate(" + (-s.yaw * 180) / Math.PI + ")",
        );
        const st = getSimTimeEl();
        if (st) st.textContent = s.time.toFixed(2) + " s";
        const dt = Math.max(0.02, s.time - prevTime);
        const speed = s.time > 0 ? Math.hypot(s.xy[0] - prevXY[0], s.xy[1] - prevXY[1]) / dt : 0;
        prevXY = s.xy;
        prevTime = s.time;
        const deg = Math.round((((((s.yaw * 180) / Math.PI) % 360) + 540) % 360) - 180);
        if (hEl) hEl.textContent = deg + "°";
        if (spEl) spEl.textContent = speed.toFixed(2) + " m/s";
        if (prEl) {
          prEl.textContent =
            s.completed.length +
            " / " +
            stops.length +
            (s.holding
              ? t(" · Dwell hold", " · 驻留核验中")
              : s.completed.length === stops.length
                ? t(" · Returning", " · 返航归位")
                : t(" · En route", " · 巡检行进"));
        }
        if (s.end) {
          if (prEl && s.end === "returned")
            prEl.textContent = stops.length + " / " + stops.length + t(" · Docked", " · 已归位");
          status(
            s.end === "returned"
              ? t("Patrol complete · back at dock", "巡检完成 · 已返回充电区")
              : s.end === "fall"
                ? t(
                    "Tracking ended before the next stop.",
                    "跟踪提前结束，未到达下一站。",
                  )
                : s.end === "offroute"
                  ? t("Patrol ended off route.", "机器人偏离路线，巡检结束。")
                  : t("Patrol timed out.", "巡检超时。"),
          );
          break;
        }
        const notice = s.completed.length + "/" + s.holding;
        if (notice !== lastNotice) {
          lastNotice = notice;
          const count = s.completed.length;
          status(
            (s.holding
              ? t("Stopping at ", "正在停靠")
              : t("En route to ", "正在前往")) +
              name(stops[count]?.[0] || "dock") +
              t(" · stops visited ", " · 已巡检 ") +
              count +
              "/" +
              stops.length,
          );
        }
        const wall = performance.now();
        for (let i = 0; i < 2 && !s.end; i++) {
          signal.throwIfAborted();
          s = await sim.step();
        }
        await new Promise((resolve) =>
          setTimeout(resolve, Math.max(0, 40 - (performance.now() - wall))),
        );
      }
    } catch (error) {
      if (signal.aborted) status(t("Patrol stopped.", "巡检已停止。"));
      else {
        console.warn("Live patrol", error);
        status(
          t(
            "Could not run the robot policy on this device. Retry or switch to the recording.",
            "此设备未能运行机器人策略，可重试或切换到巡检回放。",
          ),
        );
        releaseAfterRun = true;
      }
    } finally {
      const pst = getPosterEl();
      if (eye && open && pst && pst.hidden) {
        const canvas = getLiveEyeEl(),
          still = document.createElement("canvas");
        still.width = canvas.width;
        still.height = canvas.height;
        if (sim) {
          const camMode = liveAngle.value === "eye" ? "eye" : "chase";
          eye.draw(sim.state(), camMode);
          still.getContext("2d")?.drawImage(canvas, 0, 0);
          still.setAttribute("data-eye", "");
          still.setAttribute("aria-label", canvas.getAttribute("aria-label"));
          canvas.replaceWith(still);
        }
      }
      if (sim) getStage("runtime").textContent = t("Final frame", "仿真末帧");
      currentEye = null;
      sim?.dispose();
      eye?.dispose();
      if (releaseAfterRun || !open) await releaseCourse();
      active = null;
      paintPlan();
    }
  };
}
