// Promo videos. Desktop: hover plays muted, like a video preview. Touch: the tile you stop scrolling at
// plays muted, like a social feed. The speaker button (or a tap/click on the video) turns sound on.
// Without JavaScript the videos keep their native controls.
(function () {
  var videos = Array.prototype.slice.call(document.querySelectorAll(".reel video"));
  if (!videos.length) return;
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var hover = mq("(hover: hover) and (pointer: fine)");
  var reduce = mq("(prefers-reduced-motion: reduce)");
  var saveData = navigator.connection && navigator.connection.saveData;
  var auto = !reduce && !saveData;
  var ratios = new Map();
  document.querySelector(".reel-row").classList.add("reels-js");

  function sync(v) {
    var fig = v.closest(".reel");
    fig.classList.toggle("has-sound", !v.muted);
    var btn = fig.querySelector(".reel-sound");
    if (btn) btn.setAttribute("aria-pressed", v.muted ? "false" : "true");
  }
  function play(v) {
    videos.forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function setSound(v, on) {
    if (on) videos.forEach(function (o) { if (o !== v && !o.muted) { o.muted = true; sync(o); } });
    v.muted = !on;
    sync(v);
    if (on && v.paused) play(v);
  }

  videos.forEach(function (v) {
    var fig = v.closest(".reel");
    var btn = fig.querySelector(".reel-sound");
    v.removeAttribute("controls");
    v.muted = true;
    if (btn) btn.hidden = false;
    // Hide the cover only once frames really run ("playing"), so loading never shows black.
    v.addEventListener("playing", function () { fig.classList.add("is-playing"); });
    v.addEventListener("pause", function () { fig.classList.remove("is-playing"); });
    v.addEventListener("waiting", function () { if (v.currentTime < 0.2) fig.classList.remove("is-playing"); });
    if (btn) btn.addEventListener("click", function (e) { e.stopPropagation(); setSound(v, v.muted); });
    v.addEventListener("click", function () {
      if (v.paused) { play(v); if (!auto) setSound(v, true); }
      else setSound(v, v.muted);
    });
    if (hover && auto) {
      fig.addEventListener("mouseenter", function () { play(v); });
      fig.addEventListener("mouseleave", function () {
        if (!v.muted) return;
        v.pause();
        v.currentTime = 0; // next hover starts from the beginning, cover shows meanwhile
      });
    }
  });

  // Touch: play the most visible tile once scrolling settles; pause tiles that leave the screen.
  if (hover || !auto || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      ratios.set(e.target, e.intersectionRatio);
      if (e.intersectionRatio < 0.3 && !e.target.paused) e.target.pause();
    });
  }, { threshold: [0, 0.3, 0.6, 0.8, 1] });
  videos.forEach(function (v) { io.observe(v); });

  var timer;
  function settle() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var best = null, bestRatio = 0.6;
      videos.forEach(function (v) {
        var r = ratios.get(v) || 0;
        if (r >= bestRatio) { best = v; bestRatio = r; }
      });
      if (best && best.paused) play(best);
    }, 250);
  }
  window.addEventListener("scroll", settle, { passive: true });
  document.querySelector(".reel-row").addEventListener("scroll", settle, { passive: true });
  settle();
})();
