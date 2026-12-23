// @ts-check
/** One line per event, to stdout, where Docker keeps it. @param {string} what @param {unknown} [err] */
export const log = (what, err) => console.log(err === undefined ? what : `${what}: ${String(err instanceof Error ? err.stack : err).replace(/\s*\n\s*/g, ' | ')}`);
