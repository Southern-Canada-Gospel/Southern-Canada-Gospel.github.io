/* "Save as app": add the site to the home screen (phones) or install it (computers).
   - Android / Chrome / Edge / Samsung Internet: uses the browser's own install prompt.
   - iPhone / iPad (Safari): shows the two steps (Share, then Add to Home Screen).
   - Anything else: shows where to find the option in the browser menu.
   Hidden when the site is already open as an app.
   Built and maintained by From Gravel Hill Enterprises, https://fromgravelhill.ca/
*/
(() => {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const track = (name, params) => { if (window.gtag) gtag("event", name, params || {}); };

  let deferred = null;
  const buttons = () => document.querySelectorAll("[data-install]");
  const bar = document.querySelector(".app-bar");
  const dialog = document.getElementById("install-help");

  if (standalone) {
    document.documentElement.classList.add("is-app");
    return;
  }

  // Count visits so the mobile bar only appears on a second page view, never on the first.
  const views = (parseInt(store.get("scg-views") || "0", 10) || 0) + 1;
  store.set("scg-views", String(views));

  function showBar() {
    if (!bar || store.get("scg-bar-closed") === "1" || views < 2) return;
    if (!matchMedia("(max-width: 720px)").matches) return;
    bar.hidden = false;
  }

  function openHelp() {
    if (!dialog) return;
    dialog.querySelectorAll("[data-for]").forEach(el => {
      const f = el.dataset.for;
      el.hidden = !((f === "ios" && isIOS) || (f === "android" && isAndroid && !isIOS) || (f === "other" && !isIOS && !isAndroid));
    });
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    track("app_install_help", { platform: isIOS ? "ios" : isAndroid ? "android" : "other" });
  }

  async function install() {
    if (deferred) {
      deferred.prompt();
      const choice = await deferred.userChoice;
      track("app_install_prompt", { outcome: choice.outcome });
      deferred = null;
      if (choice.outcome === "accepted" && bar) bar.hidden = true;
    } else {
      openHelp();
    }
  }

  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferred = e;
    showBar();
  });
  window.addEventListener("appinstalled", () => {
    track("app_installed");
    if (bar) bar.hidden = true;
    buttons().forEach(b => b.hidden = true);
  });

  buttons().forEach(b => b.addEventListener("click", install));
  if (isIOS || isAndroid) showBar();

  if (bar) {
    const close = bar.querySelector("[data-close]");
    if (close) close.addEventListener("click", () => { bar.hidden = true; store.set("scg-bar-closed", "1"); });
  }
  if (dialog) {
    dialog.addEventListener("click", e => { if (e.target === dialog || e.target.closest("[data-close-dialog]")) dialog.close ? dialog.close() : dialog.removeAttribute("open"); });
  }
})();
