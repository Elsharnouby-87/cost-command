export const topic = (id, title, intro, takeaway, ...blocks) => ({ id, title, intro, takeaway, blocks });
export const prose = (title, ...paragraphs) => ({ type: 'prose', title, paragraphs });
export const cards = (title, entries, mode = 'cards') => ({ type: mode, title, entries });
export const flow = (title, entries) => cards(title, entries, 'flow');
export const table = (title, headers, rows) => ({ type: 'table', title, headers, rows });
export const note = (text) => ({ type: 'note', text });
export const instrument = (id) => ({ type: 'instrument', id });
export const formula = (title, left, right, detail) => ({ type: 'formula', title, left, right, detail });
export const worked = (title, ...examples) => ({ type: 'worked', title, examples });
