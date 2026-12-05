/**
 * Self-Hosted Hub 统一分析与事件埋点底座（GTM + GA4）
 * 使用方法：
 * 1. 申请 Google Tag Manager 或 GA4 后，只需把下方 GTM_ID 或 GA4_ID 填入真实编号即可全站生效；
 * 2. 留空时仅在 window.dataLayer 记录结构化事件，不发送任何无效外部请求；
 * 3. 全站核心转化点（下载配置包、点击 $9 付费包、导出 Compose、省钱计算器、阅读内页）已预埋标准化事件。
 */
(function () {
  "use strict";

  var CONFIG = {
    GTM_ID: "GTM-56MQP7KH", // 已启用 Self-Hosted Hub GTM 容器（统一托管 GA4 G-4K72KBYM5Z 与 Hub Events）
    GA4_ID: ""              // 已交由 GTM 托管，保持为空以避免重复统计
  };

  window.dataLayer = window.dataLayer || [];

  /* 注入 GTM（如已配置） */
  if (CONFIG.GTM_ID) {
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var gtmScript = document.createElement("script");
    gtmScript.async = true;
    gtmScript.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(CONFIG.GTM_ID);
    document.head.appendChild(gtmScript);
  }

  /* 注入直连 GA4（如已配置且未通过 GTM 托管） */
  if (CONFIG.GA4_ID) {
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CONFIG.GA4_ID, { anonymize_ip: true });
    var gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.GA4_ID);
    document.head.appendChild(gaScript);
  }

  /**
   * 标准化事件上报函数
   * @param {string} eventName 事件名称（如 pack_download / gumroad_cta_click / compose_export）
   * @param {Object} [params] 附加维度参数
   */
  window.hubTrack = function (eventName, params) {
    var payload = Object.assign({ event: eventName, page_path: window.location.pathname }, params || {});
    window.dataLayer.push(payload);
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
  };

  /* 自动监听全站带 data-track 属性的点击（如 Gumroad $9 CTA、集群内页链接） */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (!el) return;
    window.hubTrack(el.getAttribute("data-track"), {
      placement: el.getAttribute("data-placement") || "unknown",
      label: (el.getAttribute("data-label") || el.textContent || "").trim().slice(0, 80),
      href: el.getAttribute("href") || ""
    });
  });

  /* 监听邮件订阅提交 */
  document.addEventListener("submit", function (e) {
    if (e.target && e.target.classList && e.target.classList.contains("subscribe-form")) {
      window.hubTrack("newsletter_submit", { placement: "packs_subscribe" });
    }
  });

  /* 同款像素鼠标点击微火花反馈（仅桌面精细指针且未开启减少动效时启用） */
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (finePointer && !reduceMotion) {
    var DIRS = [[-11, -11], [11, -11], [-11, 11], [11, 11]];
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      DIRS.forEach(function (d) {
        var dot = document.createElement("span");
        dot.className = "px-spark";
        dot.style.left = e.clientX + "px";
        dot.style.top = e.clientY + "px";
        dot.style.setProperty("--dx", d[0] + "px");
        dot.style.setProperty("--dy", d[1] + "px");
        document.body.appendChild(dot);
        setTimeout(function () { dot.remove(); }, 300);
      });
    }, { passive: true });
  }
})();
