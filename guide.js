/**
 * Self-Hosted Hub 主题集群深度内页共用脚本
 * 功能：同步亮/暗双主题、代码块一键复制、顶部阅读进度条、回到顶部按钮与 Toast 提示。
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var themeBtn = document.getElementById("themeBtn");
  var metaThemeColor = document.getElementById("metaThemeColor");
  var toastEl = document.getElementById("pxToast");
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2000);
  }

  function setTheme(dark) {
    root.setAttribute("data-theme", dark ? "dark" : "light");
    if (themeBtn) {
      var moon = themeBtn.querySelector(".icon-moon");
      var sun = themeBtn.querySelector(".icon-sun");
      if (moon) moon.style.display = dark ? "none" : "inline-block";
      if (sun) sun.style.display = dark ? "inline-block" : "none";
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    }
    if (metaThemeColor) metaThemeColor.setAttribute("content", dark ? "#070D16" : "#E9EEF2");
    try { localStorage.setItem("hub-theme", dark ? "dark" : "light"); } catch (e) {}
  }

  var saved = null;
  try { saved = localStorage.getItem("hub-theme"); } catch (e) {}
  setTheme(saved ? saved === "dark" : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches));
  if (themeBtn) {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var animTimer = null;
    themeBtn.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") !== "dark");
      if (!reduceMotion) {
        themeBtn.classList.remove("theme-anim");
        void themeBtn.offsetWidth; // restart animation
        themeBtn.classList.add("theme-anim");
        clearTimeout(animTimer);
        animTimer = setTimeout(function () { themeBtn.classList.remove("theme-anim"); }, 750);
      }
    });
  }

  /* 代码块一键复制 */
  document.querySelectorAll(".code-copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var block = btn.closest(".code-block");
      var pre = block ? block.querySelector("pre") : null;
      if (!pre) return;
      var text = pre.textContent;
      var done = function () {
        btn.textContent = "Copied ✓";
        showToast("Code copied ✓");
        if (typeof window.hubTrack === "function") {
          window.hubTrack("guide_code_copy", { page: window.location.pathname });
        }
        setTimeout(function () { btn.textContent = "Copy"; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        ta.remove();
        done();
      }
    });
  });

  /* 阅读进度条与回到顶部 */
  var prog = document.getElementById("readProgress");
  var backTop = document.getElementById("backTop");
  if (backTop) backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  window.addEventListener("scroll", function () {
    var y = window.scrollY || window.pageYOffset;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (prog) prog.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + "%";
    if (backTop) backTop.classList.toggle("show", y > 400);
  }, { passive: true });
})();
