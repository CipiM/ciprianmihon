// Entry point: starts each small module only if its markup is on the page.
import { initPortraitLight } from "./modules/portrait-light.js";
import { initRoles } from "./modules/roles.js";
import { initHorizon } from "./modules/horizon.js";
import { initContactForm } from "./modules/contact-form.js";
import { initLanguageSwitch } from "./modules/language-switch.js";
import { initCursor } from "./modules/cursor.js";
import { initCenterFocus } from "./modules/center-focus.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

initPortraitLight(document.querySelector("[data-portrait-light]"), { reducedMotion });
initRoles(document.querySelector("[data-roles]"), { reducedMotion });
initHorizon(document.querySelector("[data-horizon]"));
initContactForm(document.querySelector("[data-contact-form]"));
initLanguageSwitch(document.querySelectorAll("[data-language-link]"));
initCursor({ reducedMotion });
initCenterFocus(document.querySelectorAll("[data-center-focus]"));
