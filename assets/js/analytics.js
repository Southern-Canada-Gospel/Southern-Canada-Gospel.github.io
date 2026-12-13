/* Google Analytics 4 (free).
   1. Put your Measurement ID in GA_ID below (from Google Analytics: Admin > Data streams > your web stream).
   2. HOSTS lists the web addresses where visits are counted. When the site moves to its own domain,
      tools/set-domain.py adds the new address here for you.
   Local testing (localhost) is never counted.
   Built and maintained by From Gravel Hill Enterprises, https://fromgravelhill.ca/
*/
(() => {
  const GA_ID = "G-SWBP0CVTCD";
  const HOSTS = ["southern-canada-gospel.github.io"];
  if (!/^G-[A-Z0-9]+$/.test(GA_ID) || GA_ID === "G-XXXXXXXXXX") return;
  const host = location.hostname.replace(/^www\./, "");
  if (!HOSTS.includes(host)) return;

  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_ID, {
    allow_google_signals: false,            // no cross-device / demographics tracking
    allow_ad_personalization_signals: false // never used for ads
  });
})();
