// The container that a pull request's own code runs in, so that it never sees a key.

/** Has Node, Git and what a browser needs. With another version of Playwright than ours, the checks download its browser first. */
export const image = 'mcr.microsoft.com/playwright:v1.63.0-noble';
/** It gets none of our environment, and runs as us, so that Git trusts the files and nothing in it can become root. Windows has no such ids, and must still load this file. */
export const locked = ['--user', `${process.getuid?.()}:${process.getgid?.()}`, '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges'];
