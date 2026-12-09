import { LOCATIONS } from "./lib/locations.js";
import { getActiveCharacter, loadGameSave, persistGameSave } from "./lib/save.js";
import { completeCaveMeditation, gainCultivation, levelLabel } from "./lib/characters.js";

const modes = { cave: { label: "Bế quan", reward: 100 }, realm: { label: "Ngao du", reward: 60 }, forest: { label: "Ngao du", reward: 60 } };
const icons = { cave: "☯", sect: "◆", realm: "✦", forest: "✣", array: "◇", tree: "✿", pavilion: "◆" };

export function mountWorldMap(container, entry) {
  const save = loadGameSave();
  let character = save.characters.find(item => item.id === entry.characterId) ?? getActiveCharacter(save);
  if (!character) { entry.onBack(); return { destroy() {} }; }
  let location = LOCATIONS.find(item => item.id === character.mapLocationId) ?? LOCATIONS.find(item => item.id === "cave");
  let activity = modes[character.mapActivity?.locationId] && character.mapActivity.remaining > 0 ? character.mapActivity : null;
  let busy = false;
  let saveFailed = false;
  let notice = "";
  let lastLog = "";
  let disposed = false;
  let zoom = 1;
  let lastTick = performance.now();
  container.innerHTML = `<main class="world-shell">
    <header class="world-header"><div class="world-brand"><span class="world-seal">道</span><div><small>THIÊN ĐỊA</small><strong>Sơn Hải Đồ</strong></div></div>
      <div class="world-profile"><strong data-name></strong><span data-level></span></div><div class="world-stats"><span>TU VI</span><strong data-cultivation></strong></div>
      <button type="button" class="world-back world-info">Nhân vật</button><button type="button" class="world-back">Đổi nhân vật</button></header>
    <div class="world-layout"><section class="world-stage" aria-label="Bản đồ thế giới">
      <div class="world-stage-caption"><span>VÂN MỘNG CHÂU</span><small>Khám phá tiên cảnh</small></div>
      <div class="world-viewport" tabindex="0" aria-label="Bản đồ: kéo hoặc cuộn để xem các địa điểm"><div class="world-image"><div class="world-markers"></div></div></div>
      <div class="world-map-controls"><button type="button" data-zoom="out" aria-label="Thu nhỏ bản đồ">−</button><button type="button" data-zoom="in" aria-label="Phóng to bản đồ">+</button></div>
      <div class="world-hint">Kéo bản đồ để khám phá · Chạm địa điểm để tiến vào</div><p class="world-status" data-status role="status" aria-live="polite"></p></section></div>
    <footer class="world-footer"><span>✦ &nbsp; Thiên địa</span><span data-clock></span><span>Đường tu tiên còn dài</span></footer></main>`;
  const $ = selector => container.querySelector(selector);
  const viewport = $(".world-viewport"), image = $(".world-image"), markers = $(".world-markers");
  const markerButtons = new Map();
  const unlocked = item => character.realmCode !== "luyen_khi" || character.levelIndex >= item.minLevel;
  for (const item of LOCATIONS) {
    const button = document.createElement("button");
    button.type = "button"; button.className = "world-marker";
    button.style.left = `${item.x}%`; button.style.top = `${item.y}%`;
    const pin = document.createElement("span"); pin.className = "world-marker-pin"; pin.textContent = icons[item.id];
    const label = document.createElement("span"); label.className = "world-marker-name"; label.textContent = item.short;
    button.append(pin, label);
    button.addEventListener("click", () => activate(item));
    markers.append(button); markerButtons.set(item.id, button);
  }
  function refresh() {
    $("[data-name]").textContent = character.name;
    $("[data-level]").textContent = levelLabel(character);
    $("[data-cultivation]").textContent = String(character.cultivation);
    $("[data-clock]").textContent = `Tháng ${Math.floor((character.worldSeconds ?? 0) / 3600) + 1}`;
    const active = LOCATIONS.find(item => item.id === activity?.locationId);
    const activityLabel = activity?.kind === "gather_herbs" ? "Thu thập Linh Thảo" : modes[active?.id]?.label;
    $("[data-status]").textContent = notice || (active ? `${activityLabel} tại ${active.name} · Còn ${activity.remaining} giây` : (character.mapJournal ?? ""));
    const logMessage = notice || (!busy && !active ? character.mapJournal : "");
    if (logMessage && logMessage !== lastLog) { entry.onLog?.(notice ? "Hệ thống" : "Tu luyện", logMessage); lastLog = logMessage; }
    for (const item of LOCATIONS) {
      const button = markerButtons.get(item.id);
      button.classList.toggle("is-selected", item.id === location.id);
      button.classList.toggle("is-locked", !unlocked(item));
      button.setAttribute("aria-pressed", String(item.id === location.id));
      button.setAttribute("aria-label", `${item.name}${unlocked(item) ? "" : `, yêu cầu Luyện Khí tầng ${item.minLevel}`}${item.id === (character.mapLocationId ?? "cave") ? ", vị trí hiện tại" : ""}`);
      button.classList.toggle("is-current", item.id === (character.mapLocationId ?? "cave"));
    }
  }
  async function commit(next) {
    const latest = loadGameSave();
    const index = latest.characters.findIndex(item => item.id === next.id);
    if (index < 0) throw new Error("Không tìm thấy nhân vật.");
    latest.characters[index] = next; latest.activeCharacterId = next.id;
    busy = true; character = next; refresh();
    try { await persistGameSave(latest); }
    catch (error) {
      saveFailed = true;
      notice = "Không thể xác nhận lưu. Tiến trình đã tạm dừng; hãy kiểm tra kết nối và tải lại trang.";
      if (!disposed) entry.onSaveError?.(error);
      throw error;
    }
    finally { busy = false; if (!disposed) refresh(); }
  }
  $(".world-info").addEventListener("click", () => entry.onCharacterInfo?.(character));
  $(".world-back:not(.world-info)").addEventListener("click", () => { if (!busy) entry.onBack(); });
  async function activate(selected) {
    location = selected;
    if (saveFailed) { refresh(); return; }
    notice = "";
    if (busy) { notice = "Đang lưu tiến trình, vui lòng thử lại."; refresh(); return; }
    if (!unlocked(selected)) { notice = `${selected.name} · Cần Luyện Khí tầng ${selected.minLevel}.`; refresh(); return; }
    if (!modes[selected.id]) { notice = `${selected.name} đang được phát triển.`; refresh(); return; }
    if (selected.id !== "cave" && activity && !(selected.id === "forest" && activity.locationId === "forest")) { notice = "Hãy hoàn tất hoạt động hiện tại trước khi ngao du."; refresh(); return; }
    if (selected.id === "forest") {
      try {
        await commit({ ...character, mapLocationId: "forest", mapActivity: activity });
        if (!disposed) await entry.onEnterForest(character.id);
      } catch (error) { if (!disposed) { if (!saveFailed) notice = error.message || "Không thể vào Yêu Lâm."; refresh(); } }
      return;
    }
    refresh();
    try {
      if (selected.id === "cave") {
        await commit({ ...character, mapLocationId: "cave", mapActivity: activity });
        if (!disposed) await entry.onEnterCave(character.id);
      } else if (!activity) {
        activity = { locationId: selected.id, remaining: 10 };
        await commit({ ...character, mapLocationId: selected.id, mapActivity: activity });
      }
    } catch (error) { if (!disposed) { if (!saveFailed) notice = error.message || "Không thể mở khu vực."; refresh(); } }
  }
  function setZoom(value) { zoom = Math.max(1, Math.min(2, value)); image.style.setProperty("--map-zoom", zoom); }
  $("[data-zoom=out]").addEventListener("click", () => setZoom(zoom - 0.2));
  $("[data-zoom=in]").addEventListener("click", () => setZoom(zoom + 0.2));
  let drag;
  viewport.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("button")) return;
    drag = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
    viewport.setPointerCapture(event.pointerId); viewport.classList.add("is-dragging");
  });
  viewport.addEventListener("pointermove", event => { if (drag) { viewport.scrollLeft = drag.left - (event.clientX - drag.x); viewport.scrollTop = drag.top - (event.clientY - drag.y); } });
  const endDrag = () => { drag = null; viewport.classList.remove("is-dragging"); };
  viewport.addEventListener("pointerup", endDrag); viewport.addEventListener("pointercancel", endDrag);
  const visibility = () => { lastTick = performance.now(); };
  document.addEventListener("visibilitychange", visibility);
  const timer = setInterval(() => {
    const now = performance.now();
    if (document.hidden || busy || saveFailed || now - lastTick < 1000) { if (document.hidden || busy || saveFailed) lastTick = now; return; }
    lastTick = now;
    let next = { ...character, worldSeconds: (character.worldSeconds ?? 0) + 1 };
    if (activity) {
      const previousActivity = activity;
      const mode = modes[activity.locationId];
      const remaining = activity.remaining - 1;
      activity = remaining > 0 ? { ...activity, remaining } : null;
      next.mapActivity = activity;
      if (!activity) {
        if (previousActivity.kind === "gather_herbs" && previousActivity.locationId === "forest") {
          next = { ...next, inventory: { ...(next.inventory ?? {}), linh_thao: (next.inventory?.linh_thao ?? 0) + 1 },
            mapJournal: "Thu thập hoàn tất · +1 Linh Thảo (thử nghiệm)" };
        } else {
          next = mode === modes.cave ? completeCaveMeditation(next, previousActivity) : gainCultivation(next, mode.reward);
          if (mode !== modes.cave) next.mapJournal = `${mode.label} hoàn tất · +${mode.reward} tu vi`;
        }
        notice = "";
      }
    }
    commit(next).catch(() => {});
  }, 1000);
  refresh();
  requestAnimationFrame(() => { viewport.scrollLeft = Math.max(0, image.offsetWidth * location.x / 100 - viewport.clientWidth / 2); });
  entry.onReady?.();
  return { destroy() { disposed = true; clearInterval(timer); document.removeEventListener("visibilitychange", visibility); container.replaceChildren(); } };
}
