export const PROMPT = '<span class="ps1">tatiana@ensslin:~$</span>';

export const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

export const cmd = (name) => `<button type="button" class="cmd-link" data-cmd="${name}">${name}</button>`;

export const controls = (...names) => names.map(cmd).join(" · ");
