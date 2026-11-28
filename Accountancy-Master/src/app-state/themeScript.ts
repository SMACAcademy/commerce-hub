// Kept apart from theme.ts, which is client code: the root layout (a server component) puts this script in the head.

/** Where the device keeps the learner's choice of colour theme: 'light' or 'dark'; nothing means the system's. */
// Shared with the Commerce Study Hub (site/app.js keeps it as JSON under 'hub:theme'), so one switch sets both.
export const THEME_KEY = 'hub:theme';

/** Run in the head of every page: sets the stored choice on <html>. Plain text, since it runs before any script loads. */
export const THEME_SCRIPT = `(function(){try{var t=JSON.parse(localStorage.getItem(${JSON.stringify(THEME_KEY)})||"null");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
