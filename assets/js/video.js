/* Click-to-play YouTube: shows the thumbnail first and loads the YouTube player
   (privacy-enhanced youtube-nocookie.com) only when the visitor taps Play.
   Counts a "video_play" event in Google Analytics.
   Built and maintained by From Gravel Hill Enterprises, https://fromgravelhill.ca/ */
(() => {
  document.querySelectorAll(".yt-facade").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const title = btn.dataset.title || "Video";
      const f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?rel=0&modestbranding=1&autoplay=1&playsinline=1";
      f.title = title;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      btn.replaceWith(f);
      f.focus();
      if (window.gtag) gtag("event", "video_play", { video_title: title, video_id: id });
    }, { once: true });
  });
})();
