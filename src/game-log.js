import "./game-log.css";

export function createGameLog() {
  const panel = document.createElement("aside");
  panel.className = "game-log";
  panel.setAttribute("aria-label", "Nhật ký game");
  const header = document.createElement("header");
  const title = document.createElement("strong");
  title.textContent = "Nhật ký";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.textContent = "Thu gọn";
  toggle.setAttribute("aria-expanded", "true");
  const list = document.createElement("ol");
  list.className = "game-log-messages";
  list.setAttribute("aria-live", "polite");
  header.append(title, toggle);
  panel.append(header, list);
  document.body.append(panel);
  toggle.addEventListener("click", () => {
    list.hidden = !list.hidden;
    toggle.textContent = list.hidden ? "Mở nhật ký" : "Thu gọn";
    toggle.setAttribute("aria-expanded", String(!list.hidden));
  });
  return {
    add(type, message) {
      if (!message) return;
      const item = document.createElement("li");
      const label = document.createElement("strong");
      label.textContent = `[${type}] `;
      item.append(label, document.createTextNode(message));
      list.append(item);
      while (list.children.length > 50) list.firstElementChild.remove();
      list.scrollTop = list.scrollHeight;
    },
    destroy() { panel.remove(); },
  };
}
