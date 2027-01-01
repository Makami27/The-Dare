// Player-typed text goes through here before it is put in innerHTML.
export const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
