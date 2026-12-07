import { ELEMENT_CONTENT, ROOT_CONTENT } from "./cultivation-content.js";

export function validRootElements(rootCode, elements) {
  const root = ROOT_CONTENT[rootCode];
  if (!root || !Array.isArray(elements)) return false;
  if (root.elementCount === null) return elements.length === 0;
  return elements.length === root.elementCount
    && new Set(elements).size === elements.length
    && elements.every(element => Object.hasOwn(ELEMENT_CONTENT, element));
}

export function rootElementsLabel(character) {
  if (!validRootElements(character.rootCode, character.rootElements) || !character.rootElements.length) return "Chưa xác định";
  return character.rootElements.map(element => ELEMENT_CONTENT[element].name).join(" · ");
}

// Bản ghi cũ chỉ được dùng khi nhân vật chưa có trường hệ trong save.
export function resolveRootElements(character, legacy) {
  if (Object.hasOwn(character, "rootElements")) {
    return validRootElements(character.rootCode, character.rootElements) ? character.rootElements : null;
  }
  return legacy?.root_code === character.rootCode && validRootElements(character.rootCode, legacy.elements)
    ? legacy.elements : null;
}
