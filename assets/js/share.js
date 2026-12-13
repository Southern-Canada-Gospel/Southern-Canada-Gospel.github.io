/* "Share this verse" button: uses the phone's share sheet, or copies the link. */
(() => {
  const btn = document.querySelector("[data-share]");
  if (!btn) return;
  const msg = document.querySelector(".share-msg");
  btn.addEventListener("click", async () => {
    const data = { title: document.title, text: btn.dataset.share, url: location.href.split("?")[0] };
    let how = "copy";
    try {
      if (navigator.share) { await navigator.share(data); how = "share_sheet"; }
      else { await navigator.clipboard.writeText(data.url); if (msg) msg.textContent = "Link copied."; }
    } catch (e) { return; }
    if (window.gtag) gtag("event", "share", { method: how, content_type: "verse", item_id: location.pathname });
  });
})();
