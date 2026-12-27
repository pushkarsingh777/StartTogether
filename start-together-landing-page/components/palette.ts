/** Scene colours come from the variables at the top of globals.css, so there is one place to change them. */
const read = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim() || "#ffffff";

export const ACCENT = read("accent");
export const STRONG = read("strong");
export const MID = read("mid");
export const PALE = read("pale");
export const GREY = read("grey");
export const WHITE = read("ink");
export const INK = read("black");
