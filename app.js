/**
 * Self-Hosted Hub 主交互脚本
 * 包含：6 语言国际化引擎、像素展柜轮播、分类与实时搜索、
 * 精准内存估算器（支持 MB/MiB/GB 与主机档位）、Docker Compose 生成器、
 * Markdown 配置包下载与在线预览、主题切换与滚动状态监听。
 */
(function () {
  "use strict";

  /* ==========================================================================
     1. 国际化字典（保留全部 6 种语言原文并补全新增交互与 FAQ 词条）
     ========================================================================== */
  var SUPPORTED = ["en", "zh", "es", "pt", "de", "ja"];
  var enDict = {};

  Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
    var k = el.getAttribute("data-i18n");
    if (!(k in enDict)) enDict[k] = el.textContent;
  });

  var I18N = {
    en: {
      aria_lang: "Language",
      view_corridor: "Corridor", view_sphere: "Sphere", view_hint: "Drag to browse — the front card stays clickable",
      aria_filter: "Filter picks",
      search_ph: "Search tools, tags, replaces...",
      dyn_result: "Showing {s} of {t} picks",
      dyn_done: "Downloaded ✓",
      meta_title: "Self-Hosted & Utility Tools Hub — Lightweight picks for low-power home servers",
      ram_summary: "Selected: <strong>{n}</strong> · Idle: <strong>~{mb} MiB</strong>{extra}",
      ram_extra_unmeasured: " (+{u} variable/CLI)",
      ram_status_empty: "Select picks to estimate",
      ram_status_ok: "Easy fit on {host}",
      ram_status_mid: "Moderate load on {host}",
      ram_status_high: "Tight on {host} — set limits",
      ram_add: "+ Add to RAM estimate",
      ram_added: "✓ Added to stack",
      toast_copied: "Copied to clipboard ✓",
      toast_link_copied: "Share link copied ✓",
      toast_downloaded: "File downloaded ✓",
      compose_empty: "# Please select at least one Docker service card above first.\n# (rtk is an on-demand host CLI and does not require a container.)",
      sav_ram_note: "Requires only ~{mb} MiB idle RAM on your N100 box",
      sav_ram_zero: "Toggle any subscription above to calculate yearly savings",
      sav_roi: "Full $9 pack pays for itself in {days} days",
      sav_roi_zero: "One-time $9 pack · zero recurring fees"
    },
    zh: {
      n_lab: "对比与省钱", n_picks: "精选", n_guides: "深度指南", n_cat: "分类", n_packs: "配置包", n_faq: "问答", n_about: "筛选原则", n_cta: "获取清单 →",
      pr_heavy: "常见重型全家桶", pr_light: "本站 N100 8 应用栈", h_b_calc: "算算每年省多少钱", kpi_ram: "相比重型面板省内存",
      lab_kick: "为什么轻量能赢", lab_title: "留住你的 4 GB 小机器，退订昂贵云服务。",
      lab_desc: "重型全家桶往往在刚装好时就吃光内存。直接对比真实空闲内存实测数据，并勾选你想替代的付费云订阅，看看每年能省多少钱。",
      lab_b_head: "内存实测对比 // 空闲 RSS", lab_b1_t: "传统重型全家桶", lab_b1_d: "Nextcloud + Plex + Portainer + 官方 Bitwarden + 数据库，在 4 GB 机器上几乎不留余量。",
      lab_b2_t: "本站 N100 轻量精选栈", lab_b2_d: "Vaultwarden (7 MB) + Navidrome (25 MiB) + FileBrowser (33 MiB) + Scrutiny (66 MiB) + Kavita (246 MiB) 等全套仅约 377 MiB。",
      lab_delta: "空闲直省 ~2.1 GB 内存", lab_read_cmp: "查看完整内存与成本对比 →",
      lab_s_head: "年度云订阅省钱计算器", lab_s_hint: "点击切换要替代的服务", lab_cta: "获取 $9 完整部署包 →",
      sav_ram_note: "你的 N100 仅需约 ~{mb} MiB 常驻空闲内存", sav_ram_zero: "勾选上方任意云订阅，实时计算年度节省金额",
      sav_roi: "$9 完整包仅需 {days} 天回本", sav_roi_zero: "$9 一次买断 · 无任何续费",
      view_cards: "卡带卡片", view_table: "极客规格表",
      th_tool: "精选条目", th_ram: "实测空闲", th_limit: "建议上限", th_replaces: "替代服务 / 用途", th_watch: "核心避坑点", th_act: "操作",
      read_guide: "阅读深度指南 →",
      cl_kick: "深度实战指南集群", cl_title: "一页只解决一个家庭服务器硬核痛点。",
      cl_desc: "围绕 N100 / 4 GB NAS 车主最常遇到的四大核心主题沉淀的独立实战手册：内存上限配置、零公网端口访问、15 分钟恢复演练与成本对比。",
      cl1_tag: "入门 + 教程", cl1_t: "如何在 4 GB 内存 N100 上稳跑 8 个自托管 Docker 服务", cl1_d: "完整宿主机目录结构、端口映射表、带 mem_limit 的 Compose 模板及防 OOM 首启清单。",
      cl2_tag: "安全 + 架构", cl2_t: "仅 Tailscale 私有访问方案：路由器零公网端口开放", cl2_d: "仅 LAN vs 仅 Tailnet 决策表、127.0.0.1 绑定 + tailscale serve HTTPS 实操与 7 步安全验收。",
      cl3_tag: "清单 + 演练", cl3_t: "15 分钟自托管备份与恢复实战演练（Backrest + Restic）", cl3_d: "三级数据目录盘点表、快照保留节奏，以及不覆盖现网数据的 7 步恢复演练。",
      cl4_tag: "对比 + 成本案例", cl4_t: "377 MiB 轻量栈 vs Nextcloud / Plex 与云订阅：内存与费用实测对比", cl4_d: "N100 硬件横向空闲内存对比、年度订阅费用拆解，以及何时才值得上重型方案。",
      cl_open: "进入指南全文 →",
      h_badge: "已在低功耗 NAS 硬件上实测：N100 级别，4–8 GB 内存 · 2026-12 验证",
      h_t1: "真正配得上内存的", h_t2: "自托管工具。",
      h_lead: "一份经过实测的精选清单，面向家庭服务器和日常实用工具，不是什么都收的大目录。每个条目都按空闲占用低、用途明确、附一条真实避坑点来筛选，让普通硬件也能多跑几个服务，不用天天盯着。",
      h_b1: "浏览精选 ↓", h_b2: "查看配置包",
      kpi_1: "9 个工具 + 3 篇指南", kpi_2: "实测常驻空闲总占用", kpi_3: "默认仅 LAN / Tailnet",
      h_m1: "共 12 条精选", h_m2: "9 个工具 + 3 篇指南", h_m3: "轻量优先：CLI 能赢就不上容器", h_m4: "默认不推重型面板",
      sl1_t: "一台 NAS，九个服务", sl1_d: "完整配置包，N100 级别硬件实测",
      sl2_t: "密码保险库", sl2_d: "Vaultwarden，空闲实测约 7 MB",
      sl3_t: "备份与恢复", sl3_d: "Backrest 快照 + 恢复演练",
      sl4_t: "硬盘健康", sl4_d: "Scrutiny 盯着 SMART 状态",
      sl5_t: "文件与媒体", sl5_d: "按封面而不是文件名浏览视频",
      sl6_t: "音乐与书库", sl6_d: "Navidrome + Kavita，自己的媒体库",
      h_note_b: "占用数字怎么看：", h_note: "标有“实测”的数字是在 N100 级别硬件上测得的空闲占用。没有诚实单一数字的场景，比如定时任务、刷新时的短时峰值，卡片会直接说明，不会编一个出来。",
      c_kick: "按用途浏览", c_title: "就四个分类，没有别的。", c_desc: "筛选下面的清单，或直接跳到某一组。一个工具如果不能干净地归进其中一个用途，就不会进这个站。",
      f_all: "全部精选", f_backup: "自托管与备份", f_media: "文件与媒体", f_prod: "效率与桌面", f_guides: "指南与清单",
      cc_backup_d: "密码、备份和硬盘健康，这些服务一旦停了，你会第一个发现。",
      cc_media_t: "文件与媒体工具", cc_media_d: "浏览和播放你已经拥有的内容，带缩略图，媒体库在小机器上也保持流畅。",
      cc_prod_t: "效率与桌面工具", cc_prod_d: "订阅阅读、一个清爽的起始页、一个 CLI 小工具，日常工具，常驻成本接近于零。",
      cc_guides_t: "部署指南与清单", cc_guides_d: "可直接照抄的 Compose 模板、私密远程访问方式，以及一次真正能做完的恢复演练。",
      cc_count: "3 条精选 →", cc_count_g: "3 篇指南 →",
      p_kick: "精选清单", p_title: "当前 12 条", p_desc: "每张卡片格式一致：它做什么、适合什么场景、为什么入选、占用多少、以及部署前要知道的那一个坑。",
      l_best: "适用", l_why: "入选理由", l_inc: "包含", l_watch: "注意", l_foot: "占用", l_format: "形式",
      bdg_sched: "按计划运行", bdg_modest: "轻量波动", bdg_tiny: "极轻单文件", bdg_zero: "0 MB 空闲",
      rep_vaultwarden: "替代：1Password / Bitwarden 云端", rep_backrest: "替代：云端备份管理面板", rep_scrutiny: "替代：付费硬盘 SMART 监控",
      rep_fb: "替代：Dropbox / Nextcloud 文件", rep_navidrome: "替代：Spotify / Apple Music", rep_kavita: "替代：Kindle / ComiXology",
      rep_freshrss: "替代：Feedly / Inoreader", rep_glance: "替代：付费起始页服务", rep_rtk: "CLI 工具 · 零常驻内存",
      v_one: "面向 Bitwarden 客户端的自托管密码管理器。", v_foot: "空闲实测约 7 MB，Docker 容器", v_best: "把账号密码放在自己的服务器上。", v_why: "空闲实测约 7 MB，手机和桌面端应用直接可用，不用再学一套新客户端。", v_watch: "务必通过 HTTPS 提供服务，并单独备份它的数据目录。",
      b_one: "restic 备份的 Web 界面，带计划任务和快照管理。", b_foot: "没有单一空闲数字：它是 restic 之上的轻量界面层；重活按计划运行，不是 24/7 常驻", b_best: "可视化查看备份历史和恢复，不用翻 CLI 日志。", b_why: "restic 之上的轻量界面；重活只在计划任务触发时才跑。", b_watch: "务必实测恢复一次，任务显示绿色不等于真能恢复。",
      s_one: "带 SMART 历史记录的硬盘健康监控。", s_foot: "实测 66 MiB，Docker 容器", s_best: "尽早发现 NAS 里快要坏的硬盘。", s_why: "实测 66 MiB，每块盘的状态和告警一目了然。", s_watch: "SMART 只是预警，不能代替备份，两者都要有。",
      fb_one: "带视频缩略图的文件浏览器（ffmpeg 版本）。", fb_foot: "实测 33 MiB（ffmpeg 版本）· Docker 容器", fb_best: "按封面而不是文件名浏览个人视频。", fb_why: "实测 33 MiB；能生成原版缺少的视频缩略图。", fb_watch: "权限确认之前，共享目录先只读挂载。",
      nv_one: "面向个人音乐库的音乐服务器。", nv_foot: "实测 25 MiB，Docker 容器", nv_best: "把本地音乐串流到手机和桌面。", nv_why: "实测 25 MiB，扫描快，播放器干净不添乱。", nv_watch: "标签要整理好，元数据乱，浏览就乱。",
      kv_one: "自托管电子书/漫画书库与归档（EPUB/PDF）。", kv_foot: "实测 246 MiB，Docker 容器：本站最重的一条", kv_best: "带进度同步的私人阅读书库。", kv_why: "实测 246 MiB，本站最重的一条，但在 4–8 GB 的机器上依然没问题。", kv_watch: "小机器上分批扫描；首次全库扫描不要和重型媒体或备份任务同时跑。",
      fr_one: "由你完全掌控的自托管 RSS 阅读器。", fr_foot: "没有单一空闲数字：PHP + SQLite/MySQL；空闲占用不高，刷新时有短时峰值", fr_best: "没有算法推荐地看博客和版本发布说明。", fr_why: "起步用 PHP + SQLite；空闲占用不高，刷新时短时冲高。", fr_watch: "刷新间隔别设得太密；遇到没有原生 RSS 的站点，要有加桥接或查询订阅源的预期。",
      gl_one: "单二进制文件的起始页仪表盘。", gl_foot: "无实测 MB 数：单二进制，空闲占用可忽略，一份 YAML 配置，无数据库", gl_best: "一个安静的主页，集中放链接、订阅源和服务状态。", gl_why: "空闲占用可忽略，一份 YAML 配置，没有数据库要维护。", gl_watch: "如果它链向管理后台，只允许局域网 / tailnet 访问。",
      rt_one: "压缩冗长命令输出的 CLI 工具。", rt_foot: "4 MB 单二进制，按需调用的 CLI：无常驻容器，空闲内存占用为零", rt_best: "会被冗长日志烧掉 token 的智能体和终端工作流。", rt_why: "只在调用时运行，零常驻内存；智能体场景实测输出 token 减少约 71%。", rt_watch: "排障时需要逐字的错误日志，不要压缩。",
      g1_t: "低内存 NAS 入门包", g1_one: "上面 9 条精选的 Compose 文件 + 目录与端口对照表。", g1_foot: "指南包，Docker Compose + 清单（Markdown / YAML）", g1_best: "在 4–8 GB 硬件上的第一周部署。", g1_inc: "内存上限、仅局域网绑定，以及可直接照抄的 Dockge 堆栈布局。", g1_watch: "内存上限要在首次启动前设好，不要等被 OOM 杀掉之后。",
      g2_t: "仅 Tailscale 访问模式", g2_one: "私密地访问家里的服务，不开任何公网端口。", g2_foot: "指南包，网络模式 + 绑定清单", g2_best: "远程访问又不暴露管理后台。", g2_inc: "Tailnet 绑定方式、MagicDNS 命名，以及哪些服务只留局域网。", g2_watch: "仪表盘里有个链接不等于访问控制，要在服务本身正确绑定。",
      g3_t: "备份与恢复测试清单", g3_one: "备什么、多久备一次、以及如何证明恢复真的能成。", g3_foot: "指南包，清单 + 恢复演练步骤", g3_best: "在 Backrest / restic 部署之后把闭环补上。", g3_inc: "数据目录盘点表、按服务划分的快照节奏、逐步恢复演练。", g3_watch: "把演练排进日程，没测过的备份会悄无声息地失效。",
      ram_title: "内存预算实时遥测", ram_host: "主机内存:", ram_presets: "场景预设:",
      pre_starter: "4GB NAS 入门", pre_media: "影音与阅读", pre_dash: "极简起始页", pre_all: "全选 8 容器",
      ram_export: "导出 Compose", ram_share: "复制分享链接", ram_clear: "清空",
      ram_add: "+ 加入内存估算", ram_added: "✓ 已加入估算",
      ram_summary: "已选：<strong>{n}</strong> 项 · 实测空闲：<strong>~{mb} MiB</strong>{extra}",
      ram_extra_unmeasured: "（含 {u} 项按需/波动服务）",
      ram_status_empty: "勾选工具卡片即可估算",
      ram_status_ok: "{host} 轻松胜任",
      ram_status_mid: "{host} 负载适中",
      ram_status_high: "{host} 偏紧，请设内存上限",
      search_ph: "搜索工具名、标签或替代软件...", search_empty: "没有匹配的条目，换个关键词或切回“全部精选”试试。",
      pk_kick: "配置包", pk_title: "复制、微调、部署。", pk_desc: "上面三篇指南打包成可以直接放上新机器的文件。没有倒计时，没有你没要的捆绑，只有配置和背后的取舍说明。",
      pk1_tag: "推荐起点", pk2_tag: "零公网端口", pk3_tag: "免费演练", pk_preview: "在线预览与复制 (.md)",
      pk1_d: "新机器从这里开始。全部 9 个工具的 Compose 文件，内存上限已按 4–8 GB 硬件设好。", pk1_l1: "每个服务一份 docker-compose.yml + .env 模板", pk1_l2: "目录与端口对照表（默认仅局域网）", pk1_l3: "Dockge 堆栈布局说明", pk1_btn: "下载入门包 (.md)", pk1_buy: "获取完整包 ($9) →",
      pk2_d: "没有公网攻击面的私密远程访问。绑定一次，之后不用再想端口转发。", pk2_l1: "每个服务的 Tailnet 绑定示例", pk2_l2: "MagicDNS 命名方案", pk2_l3: "仅局域网 vs 仅 tailnet 决策表", pk2_btn: "下载访问模式 (.md)",
      pk3_d: "免费清单。打印出来走一遍，你就会“知道”恢复能成，而不是“希望”能成。", pk3_l1: "数据目录盘点表", pk3_l2: "按服务划分的快照节奏", pk3_l3: "15 分钟恢复演练，一步一步来", pk3_btn: "下载免费清单 (.md)",
      sb_t: "每月一封邮件，只在精选有变化时发。", sb_d: "新的实测数据、某个工具被替换、或者一条值得知道的避坑点，这就是全部内容。没有周更汇总，没有赞助位。随时一键退订。", sb_btn: "用邮件订阅 →", sb_small: "双重确认：请到邮箱点确认。无垃圾邮件，随时退订。",
      faq_title: "常见问题 · 低功耗 NAS",
      faq_q1: "4 GB 内存能同时跑完这 9 个工具吗？", faq_a1: "空闲状态下完全可以（常驻合计约 450 MB 以内），前提是为每个 Docker 容器设好 mem_limit，并避免在备份时同时运行 Kavita 首次全库扫描。",
      faq_q2: "需要公网 IP 或在路由器开端口转发吗？", faq_a2: "不需要。把容器端口绑定在 127.0.0.1，通过 Tailscale 或本地反向代理安全访问即可。",
      faq_q3: "为什么这里都标注空闲内存？", faq_a3: "空闲 RSS 反映 24/7 常驻硬件的基线成本；活跃峰值（如视频缩略图生成、首次书库扫描）都已在每张卡片的“注意”栏如实标明。",
      faq_q4: "新机器应该最先装哪几个？", faq_a4: "建议先上 Backrest（备份）和 Scrutiny（硬盘健康），再在 HTTPS 后部署 Vaultwarden。",
      ft_how_t: "筛选原则", ft_how: "这里的每个工具都在低功耗 NAS 硬件（N100 级别，4–8 GB 内存）上跑过它的真实工作，不只是装上截个图。轻量优先：单二进制或按需 CLI 能干的活，就胜过常驻容器。重型管理面板和脆弱的组合即使热门也不收。如果某个条目停止维护或变重了，就会被替换，并在月度邮件里说明。",
      ft_dis_t: "免责声明", ft_d1: "部署前务必查上游文档，版本和默认值都会变。", ft_d2: "改动一套正在工作的配置之前，先备份。", ft_d3: "测试恢复。没恢复过的备份只是一个假设。", ft_d4: "占用数字是单一硬件级别上的空闲实测；你的数字会有差异。",
      ft_b1: "Self-Hosted & Utility Tools Hub：是精选清单，不是大目录。", ft_b2: "已在 N100 级别硬件上实测，4–8 GB 内存",
      modal_copy: "复制代码", modal_dl: "下载文件", modal_close: "关闭",
      aria_lang: "语言", aria_filter: "筛选精选", dyn_result: "显示 {s} / {t} 条精选", dyn_done: "已下载 ✓",
      view_corridor: "走廊", view_sphere: "球体", view_hint: "拖动浏览 — 最前面的卡片可以点击",
      toast_copied: "已复制到剪贴板 ✓", toast_link_copied: "分享链接已复制 ✓", toast_downloaded: "文件已开始下载 ✓",
      compose_empty: "# 请先在上方至少勾选一个 Docker 容器工具卡片。\n# （rtk 为按需运行的宿主 CLI，不需要容器配置。）",
      meta_title: "Self-Hosted & Utility Tools Hub：适合低功耗家庭服务器的轻量精选"
    },
    es: {
      n_picks: "Selección", n_cat: "Categorías", n_packs: "Paquetes", n_faq: "FAQ", n_about: "Cómo elegimos", n_cta: "Obtener la lista →",
      h_badge: "Probado en hardware NAS de bajo consumo — clase N100, 4–8 GB de RAM",
      h_t1: "Herramientas autohospedadas que", h_t2: "se ganan su RAM.",
      h_lead: "Una lista corta y probada para servidores domésticos y utilidades cotidianas, no un directorio de todo. Cada elección se escoge por su bajo consumo en reposo, una tarea clara y un inconveniente honesto, para que puedas ejecutar más cosas en hardware modesto sin estar pendiente de ello.",
      h_b1: "Ver la selección ↓", h_b2: "Ver paquetes de configuración",
      kpi_1: "9 herramientas + 3 guías", kpi_2: "Consumo total en reposo", kpi_3: "LAN / Tailnet por defecto",
      h_m1: "12 selecciones en total", h_m2: "9 herramientas + 3 guías", h_m3: "Ligero primero: CLI antes que contenedor cuando gana", h_m4: "Sin paneles pesados por defecto",
      sl1_t: "Un NAS, nueve servicios", sl1_d: "El paquete completo, medido en hardware clase N100",
      sl2_t: "Bóveda de contraseñas", sl2_d: "Vaultwarden con ~7 MB en reposo",
      sl3_t: "Copia y restauración", sl3_d: "Instantáneas de Backrest y un simulacro de restauración",
      sl4_t: "Salud de los discos", sl4_d: "Scrutiny vigila SMART por ti",
      sl5_t: "Archivos y medios", sl5_d: "Explora vídeos por portada, no por nombre",
      sl6_t: "Música y libros", sl6_d: "Navidrome y Kavita para tu biblioteca",
      h_note_b: "Cómo leer el consumo:", h_note: "las cifras marcadas como «medidas» son mediciones en reposo en hardware de clase N100. Cuando ningún número único es honesto —una tarea programada, un pico al actualizar— la tarjeta lo dice claramente en lugar de inventar uno.",
      c_kick: "Explorar por tarea", c_title: "Cuatro categorías. Nada más.", c_desc: "Filtra la lista de abajo o salta directamente a un grupo. Si una herramienta no encaja limpiamente en una de estas tareas, no entra en el hub.",
      f_all: "Toda la selección", f_backup: "Autohospedaje y copias", f_media: "Archivos y multimedia", f_prod: "Productividad y escritorio", f_guides: "Guías y listas",
      cc_backup_d: "Contraseñas, copias de seguridad y salud de los discos: los servicios que notarías primero si dejaran de funcionar.",
      cc_media_t: "Utilidades de archivos y multimedia", cc_media_d: "Explora y reproduce lo que ya tienes, con miniaturas y bibliotecas que siguen rápidas en equipos pequeños.",
      cc_prod_t: "Herramientas de productividad y escritorio", cc_prod_d: "Feeds, una página de inicio tranquila y una ayuda CLI: herramientas diarias con coste residente casi nulo.",
      cc_guides_t: "Guías de instalación y listas", cc_guides_d: "Patrones de compose listos para copiar, acceso remoto privado y un simulacro de restauración que sí puedes terminar.",
      cc_count: "3 selecciones →", cc_count_g: "3 guías →",
      p_kick: "Selección curada", p_title: "Las 12 actuales", p_desc: "El mismo formato en cada tarjeta: qué hace, para qué sirve, por qué entró, cuánto consume y el inconveniente que debes conocer antes de desplegarla.",
      l_best: "Ideal para", l_why: "Por qué", l_inc: "Incluye", l_watch: "Ojo", l_foot: "Consumo", l_format: "Formato",
      v_one: "Gestor de contraseñas autohospedado para clientes de Bitwarden.", v_foot: "~7 MB medidos en reposo · Contenedor Docker", v_best: "Guardar tus accesos en tu propio servidor.", v_why: "~7 MB medidos en reposo, y las apps de móvil y escritorio simplemente funcionan, sin aprender un cliente nuevo.", v_watch: "Sírvelo por HTTPS y haz copia de su carpeta de datos por separado.",
      b_one: "Interfaz web para copias con restic, con horarios y snapshots.", b_foot: "Sin cifra única de reposo: capa ligera de interfaz sobre restic; el trabajo pesado se ejecuta por horario, no 24/7", b_best: "Historial visual de copias y restauraciones sin escarbar en registros CLI.", b_why: "Interfaz ligera sobre restic; el trabajo pesado solo se ejecuta cuando hay una tarea programada.", b_watch: "Prueba una restauración una vez: un trabajo en verde no prueba que puedas recuperar.",
      s_one: "Monitorización de salud de discos con historial SMART.", s_foot: "66 MiB medidos · Contenedor Docker", s_best: "Detectar a tiempo un disco del NAS que está fallando.", s_why: "66 MiB medidos, con estado por disco y alertas en una sola vista.", s_watch: "SMART avisa, no hace copias. Mantén ambas cosas.",
      fb_one: "Explorador de archivos con miniaturas de vídeo (versión ffmpeg).", fb_foot: "33 MiB medidos (versión ffmpeg) · Contenedor Docker", fb_best: "Explorar vídeos personales por su portada, no por el nombre de archivo.", fb_why: "33 MiB medidos; genera las miniaturas que la versión estándar no tiene.", fb_watch: "Monta los recursos compartidos en solo lectura hasta confirmar los permisos.",
      nv_one: "Servidor de música personal para tu propia biblioteca.", nv_foot: "25 MiB medidos · Contenedor Docker", nv_best: "Transmitir música local al móvil y al escritorio.", nv_why: "25 MiB medidos, escaneos rápidos y un reproductor limpio que no estorba.", nv_watch: "Las etiquetas ordenadas importan: metadatos desordenados, navegación desordenada.",
      kv_one: "Biblioteca y archivo autohospedado de libros y cómics (EPUB/PDF).", kv_foot: "246 MiB medidos · Contenedor Docker — la elección más pesada aquí", kv_best: "Una biblioteca de lectura privada con progreso sincronizado.", kv_why: "246 MiB medidos: la elección más pesada aquí, aún viable en equipos de 4–8 GB.", kv_watch: "Escanea por lotes en equipos pequeños; evita los escaneos iniciales junto a tareas pesadas de multimedia o de copia.",
      fr_one: "Lector RSS autohospedado que controlas tú.", fr_foot: "Sin cifra única de reposo: PHP + SQLite/MySQL; reposo modesto, picos breves al actualizar", fr_best: "Blogs y notas de versión sin algoritmos.", fr_why: "PHP + SQLite para empezar; reposo modesto y picos breves al actualizar.", fr_watch: "Evita intervalos de actualización demasiado agresivos y espera necesitar un puente o un feed de consulta cuando falte el RSS nativo.",
      gl_one: "Panel de página de inicio en un solo binario.", gl_foot: "Sin MB medidos: binario único, reposo insignificante, una sola configuración YAML, sin base de datos", gl_best: "Una página de inicio tranquila para enlaces, feeds y estado de servicios.", gl_why: "Consumo en reposo insignificante, una sola configuración YAML y ninguna base de datos que mantener.", gl_watch: "Mantenlo solo en LAN / tailnet si enlaza a interfaces de administración.",
      rt_one: "Proxy CLI que comprime la salida verbosa de comandos.", rt_foot: "Binario único de 4 MB · CLI bajo demanda: sin contenedor residente, cero RAM en reposo", rt_best: "Flujos de agentes y terminal que queman tokens en registros verbosos.", rt_why: "Solo bajo demanda, cero RAM residente; ~71% de reducción de tokens de salida medida en uso con agentes.", rt_watch: "No comprimas los registros de error que necesitas textuales para depurar.",
      g1_t: "Paquete inicial NAS de baja memoria", g1_one: "Archivos compose + mapa de carpetas y puertos para las 9 selecciones anteriores.", g1_foot: "Paquete guía · Docker Compose + lista (Markdown / YAML)", g1_best: "Instalación de la primera semana en hardware de 4–8 GB.", g1_inc: "Límites de memoria, enlaces solo LAN y una disposición de stacks de Dockge lista para copiar.", g1_watch: "Fija los límites antes del primer arranque, no después de un cierre por falta de memoria.",
      g2_t: "Patrón de acceso solo con Tailscale", g2_one: "Accede a los servicios de casa en privado, sin abrir puertos públicos.", g2_foot: "Paquete guía · Patrón de red + lista de enlaces", g2_best: "Acceso remoto sin exponer interfaces de administración.", g2_inc: "Enlaces a la tailnet, nombres MagicDNS y qué se queda solo en LAN.", g2_watch: "Un enlace en un panel no es control de acceso: enlaza los servicios correctamente.",
      g3_t: "Lista de prueba de copia y restauración", g3_one: "Qué copiar, con qué frecuencia y cómo demostrar una restauración.", g3_foot: "Paquete guía · Lista + pasos del simulacro de restauración", g3_best: "Cerrar el círculo tras una instalación de Backrest / restic.", g3_inc: "Inventario de carpetas de datos, cadencia de snapshots y simulacro de restauración paso a paso.", g3_watch: "Programa el simulacro: las copias no probadas fallan en silencio.",
      ram_title: "ESTIMADOR DE RAM", ram_host: "Equipo:", ram_presets: "Preajustes:",
      ram_export: "Exportar Compose", ram_share: "Copiar enlace", ram_clear: "Limpiar",
      ram_add: "+ Añadir a RAM", ram_added: "✓ En tu stack",
      ram_summary: "Seleccionados: <strong>{n}</strong> · Reposo: <strong>~{mb} MiB</strong>{extra}",
      ram_status_empty: "Selecciona tarjetas para calcular", ram_status_ok: "Holgado en {host}", ram_status_mid: "Carga media en {host}", ram_status_high: "Ajustado en {host}",
      search_ph: "Buscar herramientas, etiquetas...", pk_preview: "Vista previa y copiar (.md)",
      pk_kick: "Paquetes de configuración", pk_title: "Copiar, ajustar, desplegar.", pk_desc: "Las tres guías anteriores, empaquetadas como archivos que puedes soltar en un equipo nuevo. Sin cuentas atrás ni paquetes que no pediste: solo las configuraciones y el razonamiento detrás de ellas.",
      pk1_d: "Empieza aquí si el equipo es nuevo. Archivos compose para las 9 herramientas con límites de memoria ya fijados para hardware de 4–8 GB.", pk1_l1: "docker-compose.yml por servicio + plantilla .env", pk1_l2: "Mapa de carpetas y puertos (solo LAN por defecto)", pk1_l3: "Notas de disposición de stacks en Dockge", pk1_btn: "Descargar paquete inicial (.md)", pk1_buy: "Obtener el pack completo ($9) →",
      pk2_d: "Acceso remoto privado sin superficie pública de ataque. Enlaza una vez y deja de pensar en redirecciones de puertos.", pk2_l1: "Ejemplos de enlace a la tailnet por servicio", pk2_l2: "Esquema de nombres MagicDNS", pk2_l3: "Tabla de decisión: solo LAN frente a solo tailnet", pk2_btn: "Descargar patrón (.md)",
      pk3_d: "La lista gratuita. Imprímela, trabájala una vez y sabrás —no esperarás— que una restauración funciona.", pk3_l1: "Hoja de inventario de carpetas de datos", pk3_l2: "Cadencia de snapshots por servicio", pk3_l3: "Simulacro de restauración de 15 minutos, paso a paso", pk3_btn: "Descargar lista gratuita (.md)",
      sb_t: "Un correo al mes. Solo cuando cambia una selección.", sb_d: "Nuevas mediciones, una herramienta sustituida o un inconveniente que vale la pena conocer: eso es todo el boletín. Sin resúmenes semanales ni espacios patrocinados. Cancela con un clic, cuando quieras.", sb_btn: "Suscribirse por correo →", sb_small: "Doble confirmación: confirma desde tu bandeja de entrada. Sin spam, cancela cuando quieras.",
      faq_title: "Preguntas rápidas · NAS de bajo consumo",
      faq_q1: "¿Pueden 4 GB de RAM ejecutar las 9 herramientas juntas?", faq_a1: "Sí en reposo (~450 MB en total), siempre que fijes mem_limit en Docker y evites escaneos iniciales de Kavita junto a copias de seguridad.",
      faq_q2: "¿Necesito IP pública o abrir puertos en el router?", faq_a2: "No. Vincula los contenedores a 127.0.0.1 y accede mediante Tailscale o un proxy inverso local.",
      faq_q3: "¿Por qué las mediciones son en reposo?", faq_a3: "El RSS en reposo muestra el coste base 24/7. Los picos activos se indican en el apartado Ojo de cada tarjeta.",
      faq_q4: "¿Qué debería instalar primero?", faq_a4: "Empieza con Backrest (copias) y Scrutiny (salud de discos), y luego añade Vaultwarden tras HTTPS.",
      ft_how_t: "Cómo elegimos", ft_how: "Cada herramienta aquí se probó en hardware NAS de bajo consumo (clase N100, 4–8 GB de RAM) haciendo su trabajo real, no solo instalada y capturada en pantalla. Gana lo ligero: si un solo binario o una CLI bajo demanda hace el trabajo, supera a un contenedor residente. Los paneles de gestión pesados y las combinaciones frágiles quedan fuera, aunque sean populares. Si una selección deja de mantenerse o se vuelve pesada, se sustituye y el cambio se anota en el correo mensual.",
      ft_dis_t: "Aviso", ft_d1: "Consulta siempre la documentación oficial antes de desplegar: las versiones y los valores por defecto cambian.", ft_d2: "Haz copia antes de cambiar una configuración que funciona.", ft_d3: "Prueba las restauraciones. Una copia que no has restaurado es una hipótesis.", ft_d4: "Los consumos son mediciones en reposo en una clase de hardware; tus cifras variarán.",
      ft_b1: "Self-Hosted & Utility Tools Hub: una lista curada, no un directorio.", ft_b2: "Probado en hardware de clase N100 · 4–8 GB de RAM",
      modal_copy: "Copiar", modal_dl: "Descargar", modal_close: "Cerrar",
      aria_lang: "Idioma", aria_filter: "Filtrar la selección", dyn_result: "Mostrando {s} de {t} selecciones", dyn_done: "Descargado ✓",
      view_corridor: "Pasillo", view_sphere: "Esfera", view_hint: "Arrastra para explorar — la tarjeta frontal sigue siendo clicable",
      toast_copied: "Copiado al portapapeles ✓", toast_link_copied: "Enlace copiado ✓", toast_downloaded: "Archivo descargado ✓",
      meta_title: "Self-Hosted & Utility Tools Hub — Selecciones ligeras para servidores domésticos de bajo consumo"
    },
    pt: {
      n_picks: "Seleção", n_cat: "Categorias", n_packs: "Pacotes", n_faq: "FAQ", n_about: "Como escolhemos", n_cta: "Obter a lista →",
      h_badge: "Testado em hardware NAS de baixo consumo — classe N100, 4–8 GB de RAM",
      h_t1: "Ferramentas autohospedadas que", h_t2: "merecem a sua RAM.",
      h_lead: "Uma lista curta e testada para servidores domésticos e utilitários do dia a dia — não um diretório de tudo. Cada escolha é feita pelo baixo consumo em repouso, uma tarefa clara e um senão honesto, para você rodar mais coisas em hardware modesto sem ficar vigiando.",
      h_b1: "Ver a seleção ↓", h_b2: "Ver pacotes de configuração",
      kpi_1: "9 ferramentas + 3 guias", kpi_2: "Stack medido em repouso", kpi_3: "LAN / Tailnet padrão",
      h_m1: "12 escolhas no total", h_m2: "9 ferramentas + 3 guias", h_m3: "Leve primeiro — CLI vence contêiner quando dá", h_m4: "Sem painéis pesados por padrão",
      sl1_t: "Um NAS, nove serviços", sl1_d: "O pacote completo, medido em hardware classe N100",
      sl2_t: "Cofre de senhas", sl2_d: "Vaultwarden com ~7 MB em repouso",
      sl3_t: "Backup e restauração", sl3_d: "Snapshots do Backrest e um teste de restauração",
      sl4_t: "Saúde dos discos", sl4_d: "O Scrutiny vigia o SMART por você",
      sl5_t: "Arquivos e mídia", sl5_d: "Navegue pelos vídeos pela capa, não pelo nome",
      sl6_t: "Música e livros", sl6_d: "Navidrome e Kavita para sua biblioteca",
      h_note_b: "Como ler os consumos:", h_note: "os valores marcados como “medidos” são medições em repouso em hardware da classe N100. Quando nenhum número único é honesto — uma tarefa agendada, um pico na atualização — o cartão diz isso claramente em vez de inventar um.",
      c_kick: "Navegar por tarefa", c_title: "Quatro categorias. Nada mais.", c_desc: "Filtre a lista abaixo ou vá direto a um grupo. Se uma ferramenta não se encaixa bem em uma dessas tarefas, ela não entra no hub.",
      f_all: "Todas as escolhas", f_backup: "Autohospedagem e backup", f_media: "Arquivos e mídia", f_prod: "Produtividade e desktop", f_guides: "Guias e listas",
      cc_backup_d: "Senhas, backups e saúde dos discos — os serviços que você notaria primeiro se parassem.",
      cc_media_t: "Utilitários de arquivos e mídia", cc_media_d: "Navegue e reproduza o que você já tem, com miniaturas e bibliotecas que continuam rápidas em máquinas pequenas.",
      cc_prod_t: "Ferramentas de produtividade e desktop", cc_prod_d: "Feeds, uma página inicial calma e um ajudante CLI — ferramentas diárias com custo residente quase zero.",
      cc_guides_t: "Guias de instalação e listas", cc_guides_d: "Padrões de compose prontos para copiar, acesso remoto privado e um simulado de restauração que você realmente consegue terminar.",
      cc_count: "3 escolhas →", cc_count_g: "3 guias →",
      p_kick: "Seleção curada", p_title: "As 12 atuais", p_desc: "O mesmo formato em cada cartão: o que faz, para que serve, por que entrou, quanto consome e o senão que você precisa saber antes de implantar.",
      l_best: "Ideal para", l_why: "Por quê", l_inc: "Inclui", l_watch: "Atenção", l_foot: "Consumo", l_format: "Formato",
      v_one: "Gerenciador de senhas autohospedado para clientes Bitwarden.", v_foot: "~7 MB medidos em repouso · Contêiner Docker", v_best: "Manter seus logins no seu próprio servidor.", v_why: "~7 MB medidos em repouso, e os apps de celular e desktop simplesmente funcionam — sem aprender um cliente novo.", v_watch: "Sirva por HTTPS e faça backup da pasta de dados separadamente.",
      b_one: "Interface web para backups restic, com agendamentos e snapshots.", b_foot: "Sem número único de repouso — camada leve de interface sobre o restic; o trabalho pesado roda por agendamento, não 24/7", b_best: "Histórico visual de backups e restaurações sem cavar logs de CLI.", b_why: "Interface leve sobre o restic; o trabalho pesado só roda quando uma tarefa é agendada.", b_watch: "Teste uma restauração uma vez — um trabalho verde não prova que você consegue recuperar.",
      s_one: "Monitoramento de saúde de discos com histórico SMART.", s_foot: "66 MiB medidos · Contêiner Docker", s_best: "Detectar cedo um disco do NAS que está falhando.", s_why: "66 MiB medidos, com status por disco e alertas em uma única visão.", s_watch: "SMART avisa, não faz backup. Mantenha os dois.",
      fb_one: "Navegador de arquivos com miniaturas de vídeo (versão ffmpeg).", fb_foot: "33 MiB medidos (versão ffmpeg) · Contêiner Docker", fb_best: "Navegar por vídeos pessoais pela capa, não pelo nome do arquivo.", fb_why: "33 MiB medidos; gera as miniaturas que a versão padrão não tem.", fb_watch: "Monte os compartilhamentos como somente leitura até confirmar as permissões.",
      nv_one: "Servidor de música pessoal para a sua própria biblioteca.", nv_foot: "25 MiB medidos · Contêiner Docker", nv_best: "Transmitir música local para celular e desktop.", nv_why: "25 MiB medidos, varreduras rápidas e um player limpo que não atrapalha.", nv_watch: "Tags organizadas importam — metadados bagunçados, navegação bagunçada.",
      kv_one: "Biblioteca e arquivo autohospedado de livros e quadrinhos (EPUB/PDF).", kv_foot: "246 MiB medidos · Contêiner Docker — a escolha mais pesada aqui", kv_best: "Uma biblioteca de leitura privada com progresso sincronizado.", kv_why: "246 MiB medidos — a escolha mais pesada aqui, ainda tranquila em máquinas de 4–8 GB.", kv_watch: "Faça varreduras em lotes em máquinas pequenas; evite a varredura inicial junto de tarefas pesadas de mídia ou backup.",
      fr_one: "Leitor RSS autohospedado que você controla.", fr_foot: "Sem número único de repouso — PHP + SQLite/MySQL; repouso modesto, picos breves na atualização", fr_best: "Blogs e notas de versão sem algoritmos.", fr_why: "PHP + SQLite para começar; repouso modesto, picos breves na atualização.", fr_watch: "Evite intervalos de atualização agressivos demais e espere precisar de uma ponte ou feed de consulta quando faltar RSS nativo.",
      gl_one: "Painel de página inicial em binário único.", gl_foot: "Sem MB medidos — binário único, repouso insignificante, um único YAML de configuração, sem banco de dados", gl_best: "Uma página inicial calma para links, feeds e status dos serviços.", gl_why: "Consumo em repouso insignificante, um único YAML e nenhum banco de dados para manter.", gl_watch: "Mantenha apenas em LAN / tailnet se ele linkar para interfaces de administração.",
      rt_one: "Proxy CLI que comprime a saída verbosa de comandos.", rt_foot: "Binário único de 4 MB · CLI sob demanda — sem contêiner residente, zero RAM em repouso", rt_best: "Fluxos de agentes e terminal que queimam tokens em logs verbosos.", rt_why: "Só sob demanda, zero RAM residente; redução de ~71% nos tokens de saída medida em uso com agentes.", rt_watch: "Não comprima logs de erro que você precisa literais para depurar.",
      g1_t: "Pacote inicial NAS de baixa memória", g1_one: "Arquivos compose + mapa de pastas e portas para as 9 escolhas acima.", g1_foot: "Pacote guia · Docker Compose + lista (Markdown / YAML)", g1_best: "Instalação da primeira semana em hardware de 4–8 GB.", g1_inc: "Limites de memória, vínculos somente LAN e um layout de stacks do Dockge pronto para copiar.", g1_watch: "Defina os limites antes da primeira inicialização, não depois de um encerramento por falta de memória.",
      g2_t: "Padrão de acesso somente Tailscale", g2_one: "Acesse os serviços de casa de forma privada — sem abrir portas públicas.", g2_foot: "Pacote guia · Padrão de rede + lista de vínculos", g2_best: "Acesso remoto sem expor interfaces de administração.", g2_inc: "Vínculos à tailnet, nomes MagicDNS e o que fica só na LAN.", g2_watch: "Um link num painel não é controle de acesso — vincule os serviços corretamente.",
      g3_t: "Lista de teste de backup e restauração", g3_one: "O que copiar, com que frequência e como provar uma restauração.", g3_foot: "Pacote guia · Lista + passos do simulado de restauração", g3_best: "Fechar o ciclo depois de uma instalação Backrest / restic.", g3_inc: "Inventário de pastas de dados, cadência de snapshots e simulado de restauração passo a passo.", g3_watch: "Agende o simulado — backups não testados falham em silêncio.",
      ram_title: "TELEMETRIA DE RAM", ram_host: "Host:", ram_presets: "Predefinições:",
      ram_export: "Exportar Compose", ram_share: "Copiar link", ram_clear: "Limpar",
      ram_add: "+ Adicionar à RAM", ram_added: "✓ No stack",
      ram_summary: "Selecionados: <strong>{n}</strong> · Repouso: <strong>~{mb} MiB</strong>{extra}",
      search_ph: "Buscar ferramentas, tags...", pk_preview: "Visualizar e copiar (.md)",
      pk_kick: "Pacotes de configuração", pk_title: "Copiar, ajustar, implantar.", pk_desc: "Os três guias acima, empacotados como arquivos para colocar numa máquina nova. Sem contagens regressivas, sem pacotes que você não pediu — só as configurações e o raciocínio por trás delas.",
      pk1_d: "Comece aqui se a máquina é nova. Arquivos compose para as 9 ferramentas com limites de memória já definidos para hardware de 4–8 GB.", pk1_l1: "docker-compose.yml por serviço + modelo .env", pk1_l2: "Mapa de pastas e portas (somente LAN por padrão)", pk1_l3: "Notas de layout de stacks no Dockge", pk1_btn: "Baixar pacote inicial (.md)", pk1_buy: "Obter o pack completo ($9) →",
      pk2_d: "Acesso remoto privado sem superfície pública de ataque. Vincule uma vez e pare de pensar em redirecionamento de portas.", pk2_l1: "Exemplos de vínculo à tailnet por serviço", pk2_l2: "Esquema de nomes MagicDNS", pk2_l3: "Tabela de decisão: somente LAN vs. somente tailnet", pk2_btn: "Baixar padrão (.md)",
      pk3_d: "A lista gratuita. Imprima, trabalhe nela uma vez e você vai saber — não esperar — que uma restauração funciona.", pk3_l1: "Planilha de inventário de pastas de dados", pk3_l2: "Cadência de snapshots por serviço", pk3_l3: "Simulado de restauração de 15 minutos, passo a passo", pk3_btn: "Baixar lista gratuita (.md)",
      sb_t: "Um e-mail por mês. Só quando uma escolha muda.", sb_d: "Novas medições, uma ferramenta substituída ou um senão que vale conhecer — é só isso. Sem resumos semanais, sem espaços patrocinados. Cancele com um clique, a qualquer hora.", sb_btn: "Assinar por e-mail →", sb_small: "Confirmação dupla: confirme na sua caixa de entrada. Sem spam, cancele quando quiser.",
      faq_title: "Perguntas rápidas · NAS de baixo consumo",
      faq_q1: "4 GB de RAM rodam todas as 9 escolhas juntas?", faq_a1: "Sim em repouso (~450 MB no total), desde que você configure mem_limit no Docker e evite varreduras iniciais do Kavita junto com backups.",
      faq_q2: "Preciso de IP público ou abrir portas no roteador?", faq_a2: "Não. Vincule os contêineres a 127.0.0.1 e acesse via Tailscale ou proxy reverso local.",
      faq_q3: "Por que as medições são em repouso?", faq_a3: "O RSS em repouso mostra o custo base 24/7. Picos ativos estão anotados no campo Atenção de cada cartão.",
      faq_q4: "O que instalar primeiro?", faq_a4: "Comece com Backrest (backups) e Scrutiny (saúde dos discos), depois adicione Vaultwarden atrás de HTTPS.",
      ft_how_t: "Como escolhemos", ft_how: "Cada ferramenta aqui foi testada em hardware NAS de baixo consumo (classe N100, 4–8 GB de RAM) fazendo seu trabalho real — não só instalada e fotografada. O leve vence: se um binário único ou uma CLI sob demanda faz o trabalho, ele supera um contêiner residente. Painéis de gestão pesados e combinações frágeis ficam de fora, mesmo quando populares. Se uma escolha deixa de ser mantida ou fica pesada, ela é substituída e a mudança é anotada no e-mail mensal.",
      ft_dis_t: "Aviso", ft_d1: "Confira sempre a documentação oficial antes de implantar — versões e padrões mudam.", ft_d2: "Faça backup antes de mexer numa configuração que funciona.", ft_d3: "Teste restaurações. Um backup que você nunca restaurou é uma hipótese.", ft_d4: "Os consumos são medições em repouso numa classe de hardware; os seus números vão variar.",
      ft_b1: "Self-Hosted & Utility Tools Hub — uma lista curada, não um diretório.", ft_b2: "Testado em hardware da classe N100 · 4–8 GB de RAM",
      modal_copy: "Copiar", modal_dl: "Baixar", modal_close: "Fechar",
      aria_lang: "Idioma", aria_filter: "Filtrar a seleção", dyn_result: "Mostrando {s} de {t} escolhas", dyn_done: "Baixado ✓",
      view_corridor: "Corredor", view_sphere: "Esfera", view_hint: "Arraste para explorar — o cartão da frente continua clicável",
      toast_copied: "Copiado ✓", toast_link_copied: "Link copiado ✓", toast_downloaded: "Arquivo baixado ✓",
      meta_title: "Self-Hosted & Utility Tools Hub — Escolhas leves para servidores domésticos de baixo consumo"
    },
    de: {
      n_picks: "Auswahl", n_cat: "Kategorien", n_packs: "Setup-Pakete", n_faq: "FAQ", n_about: "So wählen wir", n_cta: "Checkliste holen →",
      h_badge: "Getestet auf stromsparender NAS-Hardware — N100-Klasse, 4–8 GB RAM",
      h_t1: "Self-Hosted-Tools, die sich", h_t2: "ihren RAM verdienen.",
      h_lead: "Eine kurze, getestete Liste für Heimserver und Alltags-Utilities — kein Verzeichnis von allem. Jede Auswahl punktet mit geringem Leerlaufverbrauch, einer klaren Aufgabe und einem ehrlichen Haken, damit auf bescheidener Hardware mehr läuft, ohne dass du sie ständig beaufsichtigen musst.",
      h_b1: "Auswahl ansehen ↓", h_b2: "Setup-Pakete ansehen",
      kpi_1: "9 Tools + 3 Anleitungen", kpi_2: "Gemessener Leerlauf-Stack", kpi_3: "Standardmäßig LAN / Tailnet",
      h_m1: "12 Einträge insgesamt", h_m2: "9 Tools + 3 Anleitungen", h_m3: "Leicht zuerst — CLI schlägt Container, wenn sie gewinnt", h_m4: "Standardmäßig keine schweren Panels",
      sl1_t: "Ein NAS, neun Dienste", sl1_d: "Das komplette Paket, auf N100-Hardware gemessen",
      sl2_t: "Passwort-Tresor", sl2_d: "Vaultwarden mit ~7 MB im Leerlauf",
      sl3_t: "Backup & Wiederherstellung", sl3_d: "Backrest-Snapshots plus Wiederherstellungsübung",
      sl4_t: "Festplattengesundheit", sl4_d: "Scrutiny überwacht SMART für dich",
      sl5_t: "Dateien & Medien", sl5_d: "Videos nach Cover statt Dateiname durchsuchen",
      sl6_t: "Musik & Bücher", sl6_d: "Navidrome und Kavita für deine Bibliothek",
      h_note_b: "So liest du die Werte:", h_note: "Als „gemessen“ markierte Zahlen sind Leerlaufmessungen auf Hardware der N100-Klasse. Wo keine einzelne Zahl ehrlich ist — ein geplanter Job, eine Spitze beim Aktualisieren — sagt die Karte das offen, statt eine zu erfinden.",
      c_kick: "Nach Aufgabe stöbern", c_title: "Vier Kategorien. Sonst nichts.", c_desc: "Filtere die Liste unten oder springe direkt zu einer Gruppe. Passt ein Tool nicht sauber zu einer dieser Aufgaben, kommt es nicht in den Hub.",
      f_all: "Alle Einträge", f_backup: "Self-Hosted & Backup", f_media: "Dateien & Medien", f_prod: "Produktivität & Desktop", f_guides: "Anleitungen & Checklisten",
      cc_backup_d: "Passwörter, Backups und Laufwerksgesundheit — die Dienste, deren Ausfall du zuerst bemerken würdest.",
      cc_media_t: "Datei- & Medien-Utilities", cc_media_d: "Durchsuche und spiele, was du schon besitzt — mit Vorschaubildern und Bibliotheken, die auch auf kleinen Boxen schnell bleiben.",
      cc_prod_t: "Produktivitäts- & Desktop-Tools", cc_prod_d: "Feeds, eine ruhige Startseite und ein CLI-Helfer — Alltagstools mit nahezu null Dauerlast.",
      cc_guides_t: "Setup-Anleitungen & Checklisten", cc_guides_d: "Kopierfertige Compose-Muster, privater Fernzugriff und eine Wiederherstellungsübung, die du wirklich abschließen kannst.",
      cc_count: "3 Einträge →", cc_count_g: "3 Anleitungen →",
      p_kick: "Kuratierte Auswahl", p_title: "Die aktuellen 12", p_desc: "Gleiches Format auf jeder Karte: was es tut, wofür es passt, warum es ausgewählt wurde, sein Fußabdruck und der eine Haken, den du vor dem Deployment kennen solltest.",
      l_best: "Ideal für", l_why: "Warum", l_inc: "Enthält", l_watch: "Achtung", l_foot: "Verbrauch", l_format: "Format",
      v_one: "Self-Hosted-Passwortmanager für Bitwarden-Clients.", v_foot: "~7 MB gemessen im Leerlauf · Docker-Container", v_best: "Logins auf dem eigenen Server behalten.", v_why: "~7 MB gemessen im Leerlauf, und die Handy- und Desktop-Apps funktionieren einfach — kein neuer Client zu lernen.", v_watch: "Über HTTPS bereitstellen und den Datenordner separat sichern.",
      b_one: "Web-UI für restic-Backups, Zeitpläne und Snapshots.", b_foot: "Keine einzelne Leerlaufzahl — leichte UI-Schicht über restic; schwere Arbeit läuft geplant, nicht 24/7", b_best: "Visueller Backup-Verlauf und Wiederherstellungen ohne CLI-Log-Wühlerei.", b_why: "Leichte UI auf restic; die schwere Arbeit läuft nur, wenn ein Job geplant ist.", b_watch: "Teste eine Wiederherstellung einmal — ein grüner Job ist kein Beweis für Recovery.",
      s_one: "Laufwerksgesundheit mit SMART-Verlauf.", s_foot: "66 MiB gemessen · Docker-Container", s_best: "Eine ausfallende NAS-Platte früh erkennen.", s_why: "66 MiB gemessen, mit Status pro Laufwerk und Alarmen in einer Ansicht.", s_watch: "SMART warnt, es sichert nicht. Behalte beides.",
      fb_one: "Dateibrowser mit Video-Vorschaubildern (ffmpeg-Build).", fb_foot: "33 MiB gemessen (ffmpeg-Build) · Docker-Container", fb_best: "Persönliche Videos nach Cover statt Dateiname durchsuchen.", fb_why: "33 MiB gemessen; erzeugt die Vorschaubilder, die dem Standard-Build fehlen.", fb_watch: "Freigaben bis zur bestätigten Rechteprüfung nur lesend einhängen.",
      nv_one: "Persönlicher Musikserver für die eigene Bibliothek.", nv_foot: "25 MiB gemessen · Docker-Container", nv_best: "Lokale Musik auf Handy und Desktop streamen.", nv_why: "25 MiB gemessen, schnelle Scans und ein sauberer Player, der nicht im Weg steht.", nv_watch: "Saubere Tags zählen — chaotische Metadaten bedeuten chaotisches Stöbern.",
      kv_one: "Self-Hosted-Buch- und Comic-Bibliothek mit Archiv (EPUB/PDF).", kv_foot: "246 MiB gemessen · Docker-Container — der schwerste Eintrag hier", kv_best: "Eine private Lesebibliothek mit synchronisiertem Fortschritt.", kv_why: "246 MiB gemessen — der schwerste Eintrag hier, auf 4–8-GB-Boxen trotzdem in Ordnung.", kv_watch: "Auf kleinen Boxen in Chargen scannen; Erstscans nicht parallel zu schweren Medien- oder Backup-Jobs laufen lassen.",
      fr_one: "Self-Hosted-RSS-Reader unter deiner Kontrolle.", fr_foot: "Keine einzelne Leerlaufzahl — PHP + SQLite/MySQL; bescheidener Leerlauf, kurze Spitzen beim Aktualisieren", fr_best: "Blogs und Release Notes ohne Algorithmen.", fr_why: "Zum Start PHP + SQLite; bescheidener Leerlauf, kurze Spitzen beim Aktualisieren.", fr_watch: "Aktualisierungsintervalle nicht zu aggressiv einstellen; wo natives RSS fehlt, ist eine Bridge oder ein Query-Feed nötig.",
      gl_one: "Startseiten-Dashboard als einzelnes Binary.", gl_foot: "Keine gemessenen MB — einzelnes Binary, vernachlässigbarer Leerlauf, eine YAML-Konfiguration, keine Datenbank", gl_best: "Eine ruhige Startseite für Links, Feeds und Dienststatus.", gl_why: "Vernachlässigbarer Leerlauf, eine YAML-Konfiguration und keine Datenbank zu pflegen.", gl_watch: "Nur LAN / Tailnet, wenn es auf Admin-UIs verlinkt.",
      rt_one: "CLI-Proxy, der ausführliche Befehlsausgaben komprimiert.", rt_foot: "4 MB einzelnes Binary · CLI auf Abruf — kein residenter Container, null RAM im Leerlauf", rt_best: "Agenten- und Terminal-Workflows, die Tokens an ausführlichen Logs verbrennen.", rt_why: "Nur auf Abruf, null residenter RAM; ~71 % weniger Ausgabe-Tokens im Agenten-Einsatz gemessen.", rt_watch: "Fehlerlogs, die du zum Debuggen wörtlich brauchst, nicht komprimieren.",
      g1_t: "Low-Memory NAS Starter Pack", g1_one: "Compose-Dateien plus Ordner- und Portübersicht für die 9 Einträge oben.", g1_foot: "Anleitungspaket · Docker Compose + Checkliste (Markdown / YAML)", g1_best: "Erstinstallation in der ersten Woche auf 4–8-GB-Hardware.", g1_inc: "Speicherlimits, Nur-LAN-Bindings und ein Dockge-Stack-Layout zum direkten Kopieren.", g1_watch: "Limits vor dem ersten Start setzen, nicht nach einem Out-of-Memory-Kill.",
      g2_t: "Tailscale-Only Access Pattern", g2_one: "Heimdienste privat erreichen — keine öffentlichen Ports öffnen.", g2_foot: "Anleitungspaket · Netzwerk-Muster + Binding-Checkliste", g2_best: "Fernzugriff ohne exponierte Admin-UIs.", g2_inc: "Tailnet-Bindings, MagicDNS-Namen und was nur im LAN bleibt.", g2_watch: "Ein Dashboard-Link ist keine Zugriffskontrolle — Dienste korrekt binden.",
      g3_t: "Backup & Restore Test Checklist", g3_one: "Was sichern, wie oft — und wie du eine Wiederherstellung beweist.", g3_foot: "Anleitungspaket · Checkliste + Schritte zur Wiederherstellungsübung", g3_best: "Den Kreis nach einem Backrest- / restic-Setup schließen.", g3_inc: "Inventar der Datenordner, Snapshot-Taktung und Schritt-für-Schritt-Wiederherstellungsübung.", g3_watch: "Die Übung einplanen — ungetestete Backups versagen lautlos.",
      ram_title: "RAM-BUDGET-TELEMETRIE", ram_host: "Host:", ram_presets: "Vorlagen:",
      ram_export: "Compose exportieren", ram_share: "Link kopieren", ram_clear: "Leeren",
      ram_add: "+ Zur Schätzung", ram_added: "✓ Im Stack",
      ram_summary: "Ausgewählt: <strong>{n}</strong> · Leerlauf: <strong>~{mb} MiB</strong>{extra}",
      search_ph: "Tools, Tags durchsuchen...", pk_preview: "Vorschau & Kopieren (.md)",
      pk_kick: "Setup-Pakete", pk_title: "Kopieren, anpassen, deployen.", pk_desc: "Die drei Anleitungen oben, verpackt als Dateien für eine frische Box. Keine Countdowns, keine Bundles, die du nicht wolltest — nur die Konfigurationen und die Überlegungen dahinter.",
      pk1_d: "Hier anfangen, wenn die Box neu ist. Compose-Dateien für alle 9 Tools mit Speicherlimits, die schon für 4–8-GB-Hardware gesetzt sind.", pk1_l1: "docker-compose.yml pro Dienst + .env-Vorlage", pk1_l2: "Ordner- & Portübersicht (standardmäßig nur LAN)", pk1_l3: "Hinweise zum Dockge-Stack-Layout", pk1_btn: "Starter-Paket herunterladen (.md)", pk1_buy: "Komplettes Paket holen ($9) →",
      pk2_d: "Privater Fernzugriff ohne öffentliche Angriffsfläche. Einmal binden, dann nicht mehr an Portweiterleitungen denken.", pk2_l1: "Tailnet-Binding-Beispiele pro Dienst", pk2_l2: "MagicDNS-Namensschema", pk2_l3: "Entscheidungstabelle: nur LAN vs. nur Tailnet", pk2_btn: "Muster herunterladen (.md)",
      pk3_d: "Die kostenlose Checkliste. Ausdrucken, einmal durcharbeiten — dann weißt du, statt zu hoffen, dass eine Wiederherstellung klappt.", pk3_l1: "Arbeitsblatt: Inventar der Datenordner", pk3_l2: "Snapshot-Taktung pro Dienst", pk3_l3: "15-Minuten-Wiederherstellungsübung, Schritt für Schritt", pk3_btn: "Kostenlose Checkliste herunterladen (.md)",
      sb_t: "Ein E-Mail pro Monat. Nur, wenn sich ein Eintrag ändert.", sb_d: "Neue Messwerte, ein ersetztes Tool oder ein Haken, den man kennen sollte — das ist der ganze Newsletter. Keine Wochenzusammenfassungen, keine gesponserten Plätze. Abmeldung jederzeit mit einem Klick.", sb_btn: "Per E-Mail abonnieren →", sb_small: "Double Opt-in: Bitte im Postfach bestätigen. Kein Spam, jederzeit abbestellbar.",
      faq_title: "Kurze FAQ · Stromsparendes NAS",
      faq_q1: "Reichen 4 GB RAM für alle 9 Einträge zusammen?", faq_a1: "Im Leerlauf ja (~450 MB gesamt), sofern du Docker mem_limit setzt und Kavita-Erstscans nicht parallel zu Backups laufen lässt.",
      faq_q2: "Brauche ich eine öffentliche IP oder Portweiterleitungen?", faq_a2: "Nein. Binde Container an 127.0.0.1 und greife über Tailscale oder einen lokalen Reverse Proxy zu.",
      faq_q3: "Warum wird im Leerlauf gemessen?", faq_a3: "Leerlauf-RSS zeigt die Grundlast auf 24/7-Hardware. Lastspitzen stehen im Feld Achtung jeder Karte.",
      faq_q4: "Was sollte ich zuerst installieren?", faq_a4: "Starte mit Backrest (Backups) und Scrutiny (Laufwerksgesundheit), danach Vaultwarden hinter HTTPS.",
      ft_how_t: "So wählen wir", ft_how: "Jedes Tool hier wurde auf stromsparender NAS-Hardware (N100-Klasse, 4–8 GB RAM) bei seiner echten Arbeit getestet — nicht nur installiert und fotografiert. Leicht gewinnt: Erledigt ein einzelnes Binary oder eine CLI auf Abruf den Job, schlägt sie einen residenten Container. Schwere Management-Panels und fragile Konstruktionen bleiben draußen, auch wenn sie beliebt sind. Wird ein Eintrag nicht mehr gepflegt oder zu schwer, wird er ersetzt und die Änderung im Monats-Mail vermerkt.",
      ft_dis_t: "Hinweis", ft_d1: "Vor dem Deployment immer die Upstream-Doku prüfen — Versionen und Standards ändern sich.", ft_d2: "Vor Änderungen an einem laufenden Setup ein Backup machen.", ft_d3: "Wiederherstellungen testen. Ein Backup, das du nie wiederhergestellt hast, ist eine Hypothese.", ft_d4: "Die Verbrauchswerte sind Leerlaufmessungen auf einer Hardwareklasse; deine Zahlen werden abweichen.",
      ft_b1: "Self-Hosted & Utility Tools Hub — eine kuratierte Liste, kein Verzeichnis.", ft_b2: "Getestet auf Hardware der N100-Klasse · 4–8 GB RAM",
      modal_copy: "Kopieren", modal_dl: "Download", modal_close: "Schließen",
      aria_lang: "Sprache", aria_filter: "Auswahl filtern", dyn_result: "{s} von {t} Einträgen werden angezeigt", dyn_done: "Heruntergeladen ✓",
      view_corridor: "Korridor", view_sphere: "Kugel", view_hint: "Ziehen zum Stöbern — die vordere Karte bleibt klickbar",
      toast_copied: "Kopiert ✓", toast_link_copied: "Link kopiert ✓", toast_downloaded: "Heruntergeladen ✓",
      meta_title: "Self-Hosted & Utility Tools Hub — Leichte Auswahl für stromsparende Heimserver"
    },
    ja: {
      n_picks: "精選", n_cat: "カテゴリ", n_packs: "セットアップパック", n_faq: "FAQ", n_about: "選定基準", n_cta: "チェックリストを入手 →",
      h_badge: "低消費電力 NAS ハードウェアで実測 — N100 クラス、4–8 GB RAM",
      h_t1: "メモリを割く価値のある", h_t2: "セルフホスト・ツール。",
      h_lead: "家庭サーバーと日常ユーティリティのための、実測済みの短い精選リスト——何でも載せるディレクトリではありません。各ツールはアイドル時の低消費、明確な用途、そして正直な注意点ひとつで選ばれています。控えめなハードウェアでも、付きっきりにならずに多くを動かせます。",
      h_b1: "精選を見る ↓", h_b2: "セットアップパックを見る",
      kpi_1: "ツール 9 件 + ガイド 3 件", kpi_2: "実測アイドル合計", kpi_3: "標準 LAN / Tailnet 限定",
      h_m1: "全 12 件の精選", h_m2: "ツール 9 件 + ガイド 3 件", h_m3: "軽量優先 — CLI が勝つ場面ではコンテナより CLI", h_m4: "重い管理パネルは標準でなし",
      sl1_t: "1台のNAS、9つのサービス", sl1_d: "N100クラスで実測したフルパック",
      sl2_t: "パスワード金庫", sl2_d: "Vaultwarden、アイドル時約7MB",
      sl3_t: "バックアップと復旧", sl3_d: "Backrestのスナップショットと復旧演習",
      sl4_t: "ドライブの健康", sl4_d: "ScrutinyがSMARTを見張ります",
      sl5_t: "ファイルとメディア", sl5_d: "ファイル名ではなくカバーで動画を探す",
      sl6_t: "音楽と本", sl6_d: "NavidromeとKavitaで自分のライブラリを",
      h_note_b: "占有量の読み方：", h_note: "「実測」とある数字は N100 クラスのハードウェアで測ったアイドル時の値です。単一の数字では正直に表せない場面——定期ジョブや更新時の一時的なスパイク——では、カードにその旨を明記し、数字を作ったりしません。",
      c_kick: "用途で探す", c_title: "カテゴリは 4 つだけ。それ以外はありません。", c_desc: "下のリストを絞り込むか、グループへ直接どうぞ。どれかの用途にきれいに当てはまらないツールは、このハブには入りません。",
      f_all: "すべて", f_backup: "セルフホスト＆バックアップ", f_media: "ファイル＆メディア", f_prod: "生産性＆デスクトップ", f_guides: "ガイド＆チェックリスト",
      cc_backup_d: "パスワード、バックアップ、ドライブの健康状態——止まったら真っ先に気づくサービス群です。",
      cc_media_t: "ファイル＆メディア・ユーティリティ", cc_media_d: "サムネイル付きで手持ちのコンテンツを閲覧・再生。小さなマシンでもライブラリは軽快です。",
      cc_prod_t: "生産性＆デスクトップツール", cc_prod_d: "フィード、落ち着いたスタートページ、CLI ヘルパー——常駐コストほぼゼロの日用ツール。",
      cc_guides_t: "セットアップガイド＆チェックリスト", cc_guides_d: "そのまま使える Compose パターン、プライベートなリモートアクセス、そして実際に完走できる復元訓練。",
      cc_count: "3 件の精選 →", cc_count_g: "3 件のガイド →",
      p_kick: "精選リスト", p_title: "現在の 12 件", p_desc: "すべてのカードが同じ形式です：何をするものか、向いている場面、選ばれた理由、占有量、そして導入前に知っておくべき注意点ひとつ。",
      l_best: "用途", l_why: "選定理由", l_inc: "内容", l_watch: "注意", l_foot: "占有量", l_format: "形式",
      v_one: "Bitwarden クライアント向けのセルフホスト型パスワードマネージャー。", v_foot: "アイドル実測 約 7 MB · Docker コンテナ", v_best: "ログイン情報を自分のサーバーに置くこと。", v_why: "アイドル実測 約 7 MB で、スマホとデスクトップのアプリがそのまま使えます——新しいクライアントを覚える必要なし。", v_watch: "HTTPS で提供し、データフォルダは別途バックアップすること。",
      b_one: "restic バックアップの Web UI。スケジュールとスナップショット管理付き。", b_foot: "単一のアイドル値なし — restic の上の軽量 UI 層；重い処理はスケジュール実行で、24/7 常駐ではない", b_best: "CLI ログを掘らずにバックアップ履歴と復元を目で確認。", b_why: "restic の上の軽い UI。重い処理はジョブがスケジュールされたときだけ走ります。", b_watch: "復元を一度テストすること——ジョブが緑色でも復旧できる証明にはなりません。",
      s_one: "SMART 履歴付きのドライブ健康モニタリング。", s_foot: "実測 66 MiB · Docker コンテナ", s_best: "NAS ドライブの故障を早期に察知。", s_why: "実測 66 MiB で、ドライブごとの状態とアラートを一画面に。", s_watch: "SMART は警告であってバックアップではありません。両方を維持すること。",
      fb_one: "動画サムネイル付きファイルブラウザ（ffmpeg ビルド）。", fb_foot: "実測 33 MiB（ffmpeg ビルド）· Docker コンテナ", fb_best: "個人の動画をファイル名ではなくカバーで探す。", fb_why: "実測 33 MiB。標準ビルドにないサムネイル生成ができます。", fb_watch: "権限が確認できるまで共有は読み取り専用でマウント。",
      nv_one: "自分のライブラリのための個人用音楽サーバー。", nv_foot: "実測 25 MiB · Docker コンテナ", nv_best: "ローカル音楽をスマホとデスクトップへ配信。", nv_why: "実測 25 MiB、スキャンが速く、プレイヤーはすっきりしていて邪魔になりません。", nv_watch: "タグの整理が大事——メタデータが乱れれば閲覧も乱れます。",
      kv_one: "セルフホスト型の書籍・漫画ライブラリとアーカイブ（EPUB/PDF）。", kv_foot: "実測 246 MiB · Docker コンテナ — ここで一番重い選択", kv_best: "進捗同期付きのプライベートな読書ライブラリ。", kv_why: "実測 246 MiB——ここで一番重い選択ですが、4–8 GB のマシンなら問題ありません。", kv_watch: "小さなマシンでは分割してスキャン。初回スキャンを重いメディア処理やバックアップと同時に行わないこと。",
      fr_one: "自分でコントロールできるセルフホスト型 RSS リーダー。", fr_foot: "単一のアイドル値なし — PHP + SQLite/MySQL；アイドルは控えめで、更新時に短いスパイク", fr_best: "アルゴリズムなしでブログとリリースノートを追う。", fr_why: "最初は PHP + SQLite で。アイドルは控えめ、更新時に短いスパイクがあります。", fr_watch: "更新間隔を攻めすぎないこと。ネイティブ RSS がないサイトではブリッジやクエリフィードが必要になる前提で。",
      gl_one: "単一バイナリのスタートページ・ダッシュボード。", gl_foot: "実測 MB なし — 単一バイナリ、アイドルは無視できる水準、YAML 設定ひとつ、データベースなし", gl_best: "リンク、フィード、サービス状態を集めた落ち着いたホームページ。", gl_why: "アイドル消費は無視できる水準で、設定は YAML ひとつ、保守するデータベースがありません。", gl_watch: "管理 UI へリンクするなら LAN / tailnet 限定に。",
      rt_one: "冗長なコマンド出力を圧縮する CLI プロキシ。", rt_foot: "4 MB の単一バイナリ · オンデマンド CLI — 常駐コンテナなし、アイドル RAM ゼロ", rt_best: "冗長なログでトークンを消費するエージェントやターミナルの作業。", rt_why: "オンデマンドのみで常駐 RAM ゼロ。エージェント利用で出力トークン約 71% 削減を実測。", rt_watch: "デバッグに逐語で必要なエラーログは圧縮しないこと。",
      g1_t: "低メモリ NAS スターターパック", g1_one: "上の 9 件分の Compose ファイル＋フォルダとポートの対応表。", g1_foot: "ガイドパック · Docker Compose + チェックリスト（Markdown / YAML）", g1_best: "4–8 GB ハードウェアでの初週のセットアップ。", g1_inc: "メモリ上限、LAN 限定バインド、そのままコピーできる Dockge スタック構成。", g1_watch: "上限は初回起動前に設定すること。OOM で落とされてからでは遅い。",
      g2_t: "Tailscale のみのアクセスパターン", g2_one: "自宅のサービスにプライベートに到達——公開ポートは開けない。", g2_foot: "ガイドパック · ネットワークパターン＋バインド・チェックリスト", g2_best: "管理 UI を晒さないリモートアクセス。", g2_inc: "Tailnet バインド、MagicDNS 名、LAN 限定に残すもの。", g2_watch: "ダッシュボードにリンクがあることはアクセス制御ではありません——サービス側で正しくバインドを。",
      g3_t: "バックアップ＆復元テスト・チェックリスト", g3_one: "何を、どの頻度でバックアップし、復元をどう証明するか。", g3_foot: "ガイドパック · チェックリスト＋復元訓練の手順", g3_best: "Backrest / restic の導入後にループを閉じる。", g3_inc: "データフォルダの棚卸し、スナップショットの頻度、段階的な復元訓練。", g3_watch: "訓練を予定に入れること——未検証のバックアップは静かに失敗します。",
      ram_title: "RAM 予算テレメトリ", ram_host: "ホスト:", ram_presets: "プリセット:",
      ram_export: "Compose 出力", ram_share: "共有リンクコピー", ram_clear: "クリア",
      ram_add: "+ 見積りに追加", ram_added: "✓ 追加済み",
      ram_summary: "選択：<strong>{n}</strong> 件 · アイドル実測：<strong>~{mb} MiB</strong>{extra}",
      search_ph: "ツール名・タグで検索...", pk_preview: "プレビュー＆コピー (.md)",
      pk_kick: "セットアップパック", pk_title: "コピーして、調整して、デプロイ。", pk_desc: "上の 3 つのガイドを、新しいマシンにそのまま置けるファイルとしてパッケージ化。カウントダウンも、頼んでいないバンドルもなし——あるのは設定と、その背後にある考え方だけです。",
      pk1_d: "マシンが新しいならここから。9 ツール分の Compose ファイルに、4–8 GB ハードウェア向けのメモリ上限をあらかじめ設定済み。", pk1_l1: "サービスごとの docker-compose.yml ＋ .env テンプレート", pk1_l2: "フォルダ＆ポート対応表（既定は LAN 限定）", pk1_l3: "Dockge スタック構成のメモ", pk1_btn: "スターターパックをダウンロード (.md)", pk1_buy: "完全版パックを入手 ($9) →",
      pk2_d: "公開の攻撃面を持たないプライベートなリモートアクセス。一度バインドすれば、ポート転送のことは忘れてよい。", pk2_l1: "サービスごとの Tailnet バインド例", pk2_l2: "MagicDNS の命名スキーム", pk2_l3: "LAN 限定 vs. tailnet 限定の判断表", pk2_btn: "パターンをダウンロード (.md)",
      pk3_d: "無料のチェックリスト。印刷して一度通せば、復元が効くことを「願う」のではなく「知って」いられます。", pk3_l1: "データフォルダ棚卸しシート", pk3_l2: "サービスごとのスナップショット頻度", pk3_l3: "15 分の復元訓練をステップごとに", pk3_btn: "無料チェックリストをダウンロード (.md)",
      sb_t: "月 1 通のメール。精選に変化があったときだけ。", sb_d: "新しい実測値、ツールの入れ替え、知っておく価値のある注意点——ニュースレターはそれだけです。週刊まとめも、スポンサー枠もなし。いつでもワンクリックで解除できます。", sb_btn: "メールで購読する →", sb_small: "ダブルオプトイン：受信トレイで確認してください。スパムなし、いつでも解除できます。",
      faq_title: "よくある質問 · 低消費電力 NAS",
      faq_q1: "4 GB RAM で 9 ツールすべて同時に動かせますか？", faq_a1: "アイドル時なら十分可能です（合計約 450 MB 以内）。Docker の mem_limit を設定し、Kavita の初回スキャンをバックアップと重ねないようにしてください。",
      faq_q2: "グローバル IP やルーターのポート開放は必要ですか？", faq_a2: "不要です。コンテナを 127.0.0.1 にバインドし、Tailscale またはローカルのリバースプロキシ経由でアクセスします。",
      faq_q3: "なぜアイドル時の値で測っているのですか？", faq_a3: "アイドル RSS は 24 時間稼働の基礎コストを示します。動画サムネイルや初回スキャン等のピークは各カードの「注意」に明記しています。",
      faq_q4: "最初にどれを入れるべきですか？", faq_a4: "まずは Backrest（バックアップ）と Scrutiny（ドライブ健康）から始め、次に HTTPS 配下で Vaultwarden を追加するのがおすすめです。",
      ft_how_t: "選定基準", ft_how: "ここにあるツールはすべて、低消費電力 NAS ハードウェア（N100 クラス、4–8 GB RAM）で実際仕事をさせて試しています——インストールしてスクリーンショットを撮っただけではありません。軽さが勝ちます：単一バイナリやオンデマンド CLI で済む仕事は、常駐コンテナに勝ります。重い管理パネルや壊れやすい構成は、人気があっても除外します。保守が止まったり重くなったりした選択は入れ替え、変更は月次メールでお知らせします。",
      ft_dis_t: "免責事項", ft_d1: "デプロイ前に必ず上流のドキュメントを確認してください——バージョンと既定値は変わります。", ft_d2: "動いている構成を変える前にバックアップを。", ft_d3: "復元をテストしてください。復元したことのないバックアップは仮説です。", ft_d4: "占有量は 1 つのハードウェアクラスでのアイドル実測です。あなたの数字は異なるはずです。",
      ft_b1: "Self-Hosted & Utility Tools Hub — ディレクトリではなく、精選リストです。", ft_b2: "N100 クラスのハードウェアで実測 · 4–8 GB RAM",
      modal_copy: "コピー", modal_dl: "ダウンロード", modal_close: "閉じる",
      aria_lang: "言語", aria_filter: "精選を絞り込む", dyn_result: "{t} 件中 {s} 件の精選を表示", dyn_done: "ダウンロード完了 ✓",
      view_corridor: "回廊", view_sphere: "球体", view_hint: "ドラッグで閲覧 — 手前のカードはクリックできます",
      toast_copied: "クリップボードにコピーしました ✓", toast_link_copied: "共有リンクをコピーしました ✓", toast_downloaded: "ダウンロードしました ✓",
      meta_title: "Self-Hosted & Utility Tools Hub — 低消費電力ホームサーバー向けの軽量精選"
    }
  };

  /* ==========================================================================
     2. 配置包原文（Markdown 指南）与各服务 Docker Compose 片段
     ========================================================================== */
  var PACKS = {
    starter: "# Low-Memory NAS Starter Pack\n\nTested baseline: a low-power NAS or mini-PC (N100-class CPU, 4-8 GB RAM), Docker with Compose v2.\nPaths below are examples - adjust the host root (`/srv/selfhosted`) to your own disk layout.\n\n## The 9 picks, grouped\n\n### Self-Hosted & Backup\n- **Vaultwarden** - password manager for Bitwarden clients. Serve over HTTPS only.\n- **Backrest** - web UI for restic backups: schedules, snapshots, restore points.\n- **Scrutiny** - drive health monitoring with SMART history and alerts.\n\n### File & Media\n- **FileBrowser Quantum** (ffmpeg build) - file browser with video thumbnails. Mount shares read-only first.\n- **Navidrome** - personal music server for your own library.\n- **Kavita** - book / comic library (EPUB, PDF, CBZ). Heaviest pick here; scan in batches.\n\n### Productivity & Desktop\n- **FreshRSS** - self-hosted RSS reader (PHP + SQLite to start). Keep refresh intervals modest.\n- **Glance** - single-binary start-page dashboard, one YAML config, no database.\n- **rtk** - 4 MB single-binary CLI that compresses verbose command output. Not a container: install it on the host (or inside your agent container), run it on demand, zero resident RAM.\n\n## Recommended host folder layout\n\n```\n/srv/selfhosted/\n  compose/            # one folder per stack, compose files live here\n    vaultwarden/docker-compose.yml\n    backup/docker-compose.yml        # Backrest + Scrutiny\n    media/docker-compose.yml         # FileBrowser Quantum, Navidrome, Kavita\n    productivity/docker-compose.yml  # FreshRSS, Glance\n  data/               # service data - this is what you back up\n    vaultwarden/\n    backrest/\n    navidrome/\n    kavita/\n    freshrss/\n    glance/\n  media/              # read-only mounts where possible\n    music/\n    books/\n    videos/\n  backups/            # local restic repository (mirror it off-box too)\n```\n\nRules: one data folder per service, named after the service. Config in git, data in backups - never the other way round.\n\n## Default ports (container side) and suggested host bindings\n\n| Service | Container port | Suggested host binding | Notes |\n|---|---|---|---|\n| Vaultwarden | 80 | `127.0.0.1:8081` behind an HTTPS reverse proxy | Never expose the plain HTTP port publicly |\n| Backrest | 9898 | `127.0.0.1:9898` | Admin UI - LAN / tailnet only |\n| Scrutiny | 8080 | `127.0.0.1:8082` | Web UI; the collector needs drive access on the host |\n| FileBrowser Quantum | 8080 | `127.0.0.1:8083` | Shares mounted read-only until permissions are confirmed |\n| Navidrome | 4533 | `127.0.0.1:4533` | Safe to open to the LAN for phone apps |\n| Kavita | 5000 | `127.0.0.1:5000` | Initial library scans are the CPU peak |\n| FreshRSS | 80 | `127.0.0.1:8084` | Actualize (refresh) runs as a scheduled job |\n| Glance | 8080 | `127.0.0.1:8085` | Keep LAN / tailnet-only if it links to admin UIs |\n| rtk | - | - | On-demand CLI, no port, no container |\n\nSeveral images default to container port 8080 - that is exactly why every host binding above is distinct. Change the host side, not the container side.\n\n## Minimal docker-compose.yml pattern (memory limits + localhost binding)\n\n```yaml\nservices:\n  vaultwarden:\n    image: vaultwarden/server:latest\n    restart: unless-stopped\n    mem_limit: 256m\n    ports:\n      - \"127.0.0.1:8081:80\"        # localhost only; your HTTPS proxy faces the LAN / tailnet\n    volumes:\n      - /srv/selfhosted/data/vaultwarden:/data\n\n  navidrome:\n    image: deluan/navidrome:latest\n    restart: unless-stopped\n    mem_limit: 256m\n    ports:\n      - \"127.0.0.1:4533:4533\"\n    volumes:\n      - /srv/selfhosted/data/navidrome:/data\n      - /srv/selfhosted/media/music:/music:ro\n\n  scrutiny:\n    image: ghcr.io/analogj/scrutiny:master-omnibus\n    restart: unless-stopped\n    mem_limit: 512m\n    cap_add:\n      - SYS_RAWIO\n    ports:\n      - \"127.0.0.1:8082:8080\"\n    volumes:\n      - /srv/selfhosted/data/scrutiny:/opt/scrutiny/config\n      - /dev:/dev:ro\n```\n\nSuggested `mem_limit` starting points on a 4-8 GB box: Vaultwarden 256m, Navidrome 256m, FileBrowser Quantum 512m, FreshRSS 512m, Backrest 512m, Scrutiny 512m, Kavita 1g, Glance 128m. Set limits before first boot, not after an out-of-memory kill. If a service keeps hitting its ceiling, raise that one limit - do not remove limits entirely.\n\n## First-boot checklist\n\n- [ ] Create the folder layout above before starting any stack\n- [ ] Start one stack at a time; check `docker stats` after each\n- [ ] Put Vaultwarden behind HTTPS before creating the first account\n- [ ] Mount media shares read-only (`:ro`) until permissions are proven\n- [ ] Confirm every admin UI answers on 127.0.0.1 only, then layer LAN / tailnet access per the Tailscale pattern pack\n- [ ] Run the Backup & Restore checklist pack before you call the setup done\n",
    tailscale: "# Tailscale-Only Access Pattern\n\nGoal: reach home services from anywhere, open no public ports, and keep admin surfaces off the open internet.\n\n## Access-boundary decision table\n\n| Boundary | Use it for | How it is reached | Examples from the 9 picks |\n|---|---|---|---|\n| LAN only | Services you never need away from home, or that are dangerous to expose | Home network only; nothing published beyond the router | Scrutiny collector details, first-run setup wizards, Dockge while you are still configuring |\n| Tailnet only | Your daily drivers: passwords, files, music, dashboards | Devices signed into your tailnet, via MagicDNS names | Vaultwarden, Backrest UI, FileBrowser Quantum, Navidrome, Kavita, FreshRSS, Glance |\n| HTTPS reverse proxy required | Anything a browser demands HTTPS for, or that non-tailnet people must reach | Reverse proxy (Caddy / Traefik / nginx) terminating TLS, ideally still bound to the tailnet interface | Vaultwarden (Bitwarden clients require HTTPS), any service you deliberately share with family who are not on the tailnet |\n\nRule of thumb: default to tailnet only. Promote a service to the reverse-proxy row only when you can name the reason.\n\n## Binding examples\n\nBind a container to the host's Tailscale IP (find it with `tailscale ip -4`, it starts with `100.`):\n\n```yaml\nservices:\n  backrest:\n    image: garethgeorge/backrest:latest\n    restart: unless-stopped\n    mem_limit: 512m\n    ports:\n      - \"100.x.x.x:9898:9898\"   # replace 100.x.x.x with this host's Tailscale IP\n```\n\nOr keep the container on localhost and let Tailscale Serve publish it to your tailnet over HTTPS:\n\n```yaml\n    ports:\n      - \"127.0.0.1:9898:9898\"   # container never leaves loopback\n```\n\n```bash\ntailscale serve --bg 9898\n# Backrest is now reachable at https://<machine>.<tailnet>.ts.net by tailnet devices only\n```\n\nUse MagicDNS names (`https://nas.<tailnet>.ts.net`) instead of raw `100.x` addresses in bookmarks and dashboards - names survive IP changes, addresses do not.\n\n## What stays LAN-only, even with a tailnet\n\n- Router, switch and NAS vendor admin panels you have not deliberately reviewed\n- Docker socket proxies and anything that can control the host\n- First-run / setup endpoints of a new service, until the admin account exists and setup is locked\n\n## Verification checklist\n\n- [ ] From a phone on mobile data (Wi-Fi off), open each service by its MagicDNS name - it must load\n- [ ] From the same phone, try the host's public IP and the service port - it must NOT load\n- [ ] `docker ps` shows host bindings as `127.0.0.1` or the `100.x` tailnet IP, never `0.0.0.0` for admin UIs\n- [ ] Router has no port-forwarding rules pointing at these services\n- [ ] Vaultwarden answers over HTTPS (via proxy or Tailscale Serve), not plain HTTP\n- [ ] A device that is not in the tailnet cannot resolve or reach the MagicDNS names\n- [ ] Tailnet ACLs: only your devices (or a tagged server group) can reach the NAS ports\n\nRemember: a link on a dashboard is not access control. The bind on the service itself is.\n",
    backup: "# Backup & Restore Test Checklist\n\nWorks with Backrest / restic, but the inventory and the drill apply to any backup tool.\n\n## 1. Data-folder inventory - tick off every directory you would cry about losing\n\nConfig & accounts (small, irreplaceable):\n- [ ] Vaultwarden data folder (vaults, attachments, config) - back up separately from everything else\n- [ ] FreshRSS data (feeds, read state) and its database\n- [ ] Glance config YAML (tiny, but it is your whole dashboard)\n- [ ] Every stack's `docker-compose.yml` + `.env` files\n- [ ] Reverse-proxy config and TLS settings (if hand-written)\n\nLibraries & state (medium, painful to rebuild):\n- [ ] Navidrome data folder (library database, playlists, play counts) - the music files themselves are a separate, larger job\n- [ ] Kavita data folder (library database, reading progress)\n- [ ] FileBrowser Quantum database (users, shares, settings)\n- [ ] Scrutiny config (history is nice to keep; the tool itself is re-installable)\n\nSystem:\n- [ ] NAS / host config exports you cannot recreate from the compose files\n- [ ] A note of what is deliberately NOT backed up (caches, thumbnails - they regenerate)\n\n## 2. Snapshot cadence by data tier\n\n| Tier | What | Suggested cadence | Retention |\n|---|---|---|---|\n| Tier 1 - accounts & config | Vaultwarden, compose files, proxy config, Glance YAML | Daily (or on every change for compose files, via git) | 30 daily snapshots |\n| Tier 2 - app state | FreshRSS, Navidrome, Kavita, FileBrowser databases | Daily to every 2 days | 14-30 snapshots |\n| Tier 3 - media libraries | Music, books, videos | Weekly, or after big imports | 4-8 snapshots; consider a second copy off-box |\n| Off-box copy | Tier 1 + Tier 2 at minimum | Weekly sync to a second location (external drive, second machine, or encrypted cloud bucket) | Keep the last 4 weekly copies |\n\nA backup that only exists on the same box is protection against deletion, not against disk failure or theft.\n\n## 3. The 15-minute restore drill (temporary folder, nothing overwritten)\n\nDo this once after setup, then quarterly. Time it - the point is that it stays boring.\n\n1. **(2 min)** In Backrest, pick one small Tier 1 or Tier 2 service - FreshRSS or Glance config is ideal for a first run.\n2. **(1 min)** Note the snapshot ID and date you are restoring from. Write it down; future-you needs to know which snapshot was proven good.\n3. **(3 min)** Restore that snapshot into a *new temporary folder* (e.g. `restore-test-2026/`), never over the live data folder.\n4. **(4 min)** Open the restored data and verify one real item: a feed and its read state, the dashboard layout, a playlist - something you recognise, not just a file listing.\n5. **(2 min)** Check file counts / sizes against the live folder. Wildly different numbers mean the backup job is missing a path - fix the inventory in section 1.\n6. **(2 min)** Delete the temporary folder, log the drill date and the snapshot ID next to this checklist.\n7. **(1 min)** Schedule the next drill now, while you are thinking about it.\n\n## Sign-off\n\n- [ ] Inventory above matches the folders that actually exist on the host\n- [ ] Every Tier 1 folder appears in at least one backup job\n- [ ] One off-box copy exists and is not on the same disk\n- [ ] Restore drill completed once, date logged: ____________\n\nRemember: a green backup job is not proof of recovery. The drill is the proof.\n"
  };

  var COMPOSE_SNIPPETS = {
    vaultwarden: "  vaultwarden:\n    image: vaultwarden/server:latest\n    restart: unless-stopped\n    mem_limit: 256m\n    ports:\n      - \"127.0.0.1:8081:80\"\n    volumes:\n      - /srv/selfhosted/data/vaultwarden:/data",
    backrest: "  backrest:\n    image: garethgeorge/backrest:latest\n    restart: unless-stopped\n    mem_limit: 512m\n    ports:\n      - \"127.0.0.1:9898:9898\"\n    volumes:\n      - /srv/selfhosted/data/backrest:/data",
    scrutiny: "  scrutiny:\n    image: ghcr.io/analogj/scrutiny:master-omnibus\n    restart: unless-stopped\n    mem_limit: 512m\n    cap_add:\n      - SYS_RAWIO\n    ports:\n      - \"127.0.0.1:8082:8080\"\n    volumes:\n      - /srv/selfhosted/data/scrutiny:/opt/scrutiny/config\n      - /dev:/dev:ro",
    "filebrowser-quantum": "  filebrowser:\n    image: gtstef/filebrowser:latest\n    restart: unless-stopped\n    mem_limit: 512m\n    ports:\n      - \"127.0.0.1:8083:80\"\n    volumes:\n      - /srv/selfhosted/media:/srv:ro",
    navidrome: "  navidrome:\n    image: deluan/navidrome:latest\n    restart: unless-stopped\n    mem_limit: 256m\n    ports:\n      - \"127.0.0.1:4533:4533\"\n    volumes:\n      - /srv/selfhosted/data/navidrome:/data\n      - /srv/selfhosted/media/music:/music:ro",
    kavita: "  kavita:\n    image: jvmilazz0/kavita:latest\n    restart: unless-stopped\n    mem_limit: 1g\n    ports:\n      - \"127.0.0.1:5000:5000\"\n    volumes:\n      - /srv/selfhosted/data/kavita:/kavita/config\n      - /srv/selfhosted/media/books:/books:ro",
    freshrss: "  freshrss:\n    image: freshrss/freshrss:latest\n    restart: unless-stopped\n    mem_limit: 512m\n    ports:\n      - \"127.0.0.1:8084:80\"\n    volumes:\n      - /srv/selfhosted/data/freshrss:/var/www/FreshRSS/data",
    glance: "  glance:\n    image: glanceapp/glance:latest\n    restart: unless-stopped\n    mem_limit: 128m\n    ports:\n      - \"127.0.0.1:8085:8080\"\n    volumes:\n      - /srv/selfhosted/data/glance:/app/config"
  };

  /* ==========================================================================
     3. 全局状态与工具函数
     ========================================================================== */
  var currentLang = "en";
  var activeFilter = "all";
  var searchQuery = "";
  var hostRamMb = 4096;
  var selectedSlugs = new Set();
  var modalFilename = "docker-compose.yml";
  var toastTimer = null;


  /* naspicks 改版新增文案（2026-12-06）：合并进 I18N，覆盖旧 h_t1/h_t2 */
  var I18N_EXTRA = {
    en: { h_t1: "Low-memory self-hosted tools,", h_t2: "measured on real hardware.", n_ai: "AI", fx_pause: "Pause motion", fx_resume: "Resume motion", hero_search_ph: "What do you need? Photos, passwords, RSS…", hero_search_btn: "Search", ai_kick: "AI on small hardware", ai_title: "AI that fits a low-power NAS", ai_desc: "No GPU required: the AI-adjacent picks here are the ones that already run on N100-class boxes — agent tooling, feeds for AI news, and a calm dashboard to watch it all.", ai_badge: "AI-generated summary", ai_c1: "A 4 MB on-demand CLI that compresses verbose command output before it reaches your AI agent — measured ~71% fewer output tokens, zero resident RAM.", ai_c2_t: "FreshRSS — your AI news intake", ai_c2: "Self-hosted RSS with modest refresh intervals: feed your AI reading habit without another cloud subscription or a heavy stack.", ai_c3_t: "Glance — one calm dashboard", ai_c3: "A single-binary start page (one YAML, no database) to watch services, feeds and links — the control panel for everything above.", ai_view: "See the pick ↓", ai_note: "AI-generated summaries above; every RAM figure on this site is measured on real N100-class hardware.", stack_gen: "Generate docker-compose.yml", stack_pack: "Get the full $9 pack →", stack_info: "<strong>{n}</strong> selected · ~<strong>{mb} MiB</strong> idle" },
    zh: { h_t1: "低内存自托管工具，", h_t2: "真机实测。", n_ai: "AI", fx_pause: "暂停动效", fx_resume: "恢复动效", hero_search_ph: "描述你的需求 — 如照片备份、密码、RSS…", hero_search_btn: "搜索", ai_kick: "小硬件上的 AI", ai_title: "跑得动弱 NAS 的 AI", ai_desc: "不需要显卡：这里的 AI 相关精选都是已经能在 N100 级小盒子上跑的——Agent 工具、AI 资讯订阅，和一个安静的仪表盘。", ai_badge: "AI 生成摘要", ai_c1: "4 MB 按需 CLI，在冗长命令输出到达你的 AI Agent 之前先压缩——实测输出 token 减少约 71%，零常驻内存。", ai_c2_t: "FreshRSS — 你的 AI 资讯入口", ai_c2: "自托管 RSS，刷新间隔克制：喂饱你的 AI 阅读习惯，不用再订一个云服务，也不用重型全家桶。", ai_c3_t: "Glance — 一个安静的仪表盘", ai_c3: "单二进制起始页（一个 YAML，无数据库），看服务、订阅和链接——上面这一切的控制面板。", ai_view: "看这个精选 ↓", ai_note: "以上为 AI 生成摘要；本站每个内存数字都是 N100 级真机实测。", stack_gen: "生成 docker-compose.yml", stack_pack: "获取完整 $9 包 →", stack_info: "已选 <strong>{n}</strong> 项 · 空闲约 <strong>{mb} MiB</strong>" },
    es: { h_t1: "Herramientas autohospedadas de baja memoria,", h_t2: "medidas en hardware real.", n_ai: "IA", fx_pause: "Pausar movimiento", fx_resume: "Reanudar movimiento", hero_search_ph: "Describe lo que necesitas — p. ej. fotos, contraseñas, RSS…", hero_search_btn: "Buscar", ai_kick: "IA en hardware pequeño", ai_title: "IA que cabe en un NAS modesto", ai_desc: "Sin GPU: las selecciones de IA aquí ya funcionan en equipos clase N100: herramientas para agentes, feeds de noticias de IA y un panel tranquilo.", ai_badge: "Resumen generado por IA", ai_c1: "Una CLI de 4 MB bajo demanda que comprime la salida verbosa antes de que llegue a tu agente de IA: ~71 % menos tokens, cero RAM residente.", ai_c2_t: "FreshRSS — tu entrada de noticias de IA", ai_c2: "RSS autohospedado con refrescos moderados: alimenta tu lectura de IA sin otra suscripción en la nube.", ai_c3_t: "Glance — un panel tranquilo", ai_c3: "Página de inicio de un solo binario (un YAML, sin base de datos) para vigilar servicios, feeds y enlaces.", ai_view: "Ver la selección ↓", ai_note: "Resúmenes generados por IA; cada cifra de RAM está medida en hardware real clase N100.", stack_gen: "Generar docker-compose.yml", stack_pack: "Obtener el pack completo ($9) →", stack_info: "<strong>{n}</strong> seleccionados · ~<strong>{mb} MiB</strong> en reposo" },
    pt: { h_t1: "Ferramentas autohospedadas de baixa memória,", h_t2: "medidas em hardware real.", n_ai: "IA", fx_pause: "Pausar movimento", fx_resume: "Retomar movimento", hero_search_ph: "Descreva o que precisa — ex.: fotos, senhas, RSS…", hero_search_btn: "Buscar", ai_kick: "IA em hardware pequeno", ai_title: "IA que cabe num NAS modesto", ai_desc: "Sem GPU: as escolhas de IA aqui já rodam em caixas classe N100 — ferramentas para agentes, feeds de notícias de IA e um painel calmo.", ai_badge: "Resumo gerado por IA", ai_c1: "CLI de 4 MB sob demanda que comprime a saída verbosa antes de chegar ao seu agente de IA — ~71% menos tokens, zero RAM residente.", ai_c2_t: "FreshRSS — sua entrada de notícias de IA", ai_c2: "RSS autohospedado com atualizações moderadas: alimente sua leitura de IA sem outra assinatura na nuvem.", ai_c3_t: "Glance — um painel calmo", ai_c3: "Página inicial de binário único (um YAML, sem banco de dados) para acompanhar serviços, feeds e links.", ai_view: "Ver a escolha ↓", ai_note: "Resumos gerados por IA; cada número de RAM foi medido em hardware real classe N100.", stack_gen: "Gerar docker-compose.yml", stack_pack: "Obter o pack completo ($9) →", stack_info: "<strong>{n}</strong> selecionados · ~<strong>{mb} MiB</strong> em repouso" },
    de: { h_t1: "Speichersparende Self-Hosted-Tools,", h_t2: "auf echter Hardware gemessen.", n_ai: "KI", fx_pause: "Bewegung pausieren", fx_resume: "Bewegung fortsetzen", hero_search_ph: "Beschreibe, was du brauchst — z. B. Fotos, Passwörter, RSS…", hero_search_btn: "Suchen", ai_kick: "KI auf kleiner Hardware", ai_title: "KI, die auf ein schwaches NAS passt", ai_desc: "Keine GPU nötig: Die KI-nahen Picks hier laufen bereits auf N100-Boxen — Agenten-Tools, Feeds für KI-News und ein ruhiges Dashboard.", ai_badge: "KI-generierte Zusammenfassung", ai_c1: "Eine 4-MB-CLI auf Abruf, die ausführliche Befehlsausgaben komprimiert, bevor sie deinen KI-Agenten erreichen — ~71 % weniger Tokens, null residenter RAM.", ai_c2_t: "FreshRSS — dein KI-News-Eingang", ai_c2: "Self-Hosted RSS mit moderaten Intervallen: KI-Lektüre ohne weiteres Cloud-Abo und ohne schweren Stack.", ai_c3_t: "Glance — ein ruhiges Dashboard", ai_c3: "Startseite als einzelnes Binary (ein YAML, keine Datenbank) für Dienste, Feeds und Links.", ai_view: "Pick ansehen ↓", ai_note: "KI-generierte Zusammenfassungen; jede RAM-Angabe wurde auf echter N100-Hardware gemessen.", stack_gen: "docker-compose.yml erzeugen", stack_pack: "Komplettes Paket holen ($9) →", stack_info: "<strong>{n}</strong> ausgewählt · ~<strong>{mb} MiB</strong> im Leerlauf" },
    ja: { h_t1: "低メモリのセルフホストツール、", h_t2: "実機で実測。", n_ai: "AI", fx_pause: "動きを止める", fx_resume: "動きを再開", hero_search_ph: "必要なものを入力 — 例：写真バックアップ、パスワード、RSS…", hero_search_btn: "検索", ai_kick: "小さなハードウェアの AI", ai_title: "弱い NAS でも動く AI", ai_desc: "GPU 不要：ここにある AI 関連ピックは N100 クラスのボックスで既に動くものだけ——エージェント用ツール、AI ニュースのフィード、静かなダッシュボード。", ai_badge: "AI 生成の要約", ai_c1: "冗長なコマンド出力が AI エージェントに届く前に圧縮する 4 MB のオンデマンド CLI——出力トークン約 71% 削減を実測、常駐 RAM ゼロ。", ai_c2_t: "FreshRSS — AI ニュースの入口", ai_c2: "控えめな更新間隔のセルフホスト RSS。クラウドの追加契約なしに AI の読み物を供給します。", ai_c3_t: "Glance — 静かなダッシュボード", ai_c3: "単一バイナリのスタートページ（YAML ひとつ、データベースなし）でサービス、フィード、リンクを見守ります。", ai_view: "ピックを見る ↓", ai_note: "以上は AI 生成の要約です。本サイトの RAM 数値はすべて N100 クラスの実機で実測しています。", stack_gen: "docker-compose.yml を生成", stack_pack: "完全版パックを入手 ($9) →", stack_info: "<strong>{n}</strong> 件選択 · アイドル約 <strong>{mb} MiB</strong>" }
  };
  Object.keys(I18N_EXTRA).forEach(function (lang) {
    if (I18N[lang]) Object.assign(I18N[lang], I18N_EXTRA[lang]);
  });

  function tr(key) {
    var d = I18N[currentLang] || {};
    if (d[key]) return d[key];
    if (enDict[key]) return enDict[key];
    if (I18N.en[key]) return I18N.en[key];
    return null;
  }

  function showToast(msg) {
    var el = document.getElementById("pxToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function triggerDownload(filename, content, mime) {
    var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
    if (onDone) onDone();
  }

  /* ==========================================================================
     4. 主题切换（亮色纸感 vs 深色琥珀终端）
     ========================================================================== */
  var root = document.documentElement;
  var themeBtn = document.getElementById("themeBtn");
  var metaThemeColor = document.getElementById("metaThemeColor");

  function setTheme(dark) {
    root.setAttribute("data-theme", dark ? "dark" : "light");
    if (themeBtn) {
      var moon = themeBtn.querySelector(".icon-moon");
      var sun = themeBtn.querySelector(".icon-sun");
      if (moon) moon.style.display = dark ? "none" : "inline-block";
      if (sun) sun.style.display = dark ? "inline-block" : "none";
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
    }
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", dark ? "#070D16" : "#E9EEF2");
    }
    try { localStorage.setItem("hub-theme", dark ? "dark" : "light"); } catch (e) {}
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem("hub-theme"); } catch (e) {}
  setTheme(savedTheme ? savedTheme === "dark" : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches));

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") !== "dark");
    });
  }

  /* ==========================================================================
     5. 卡片索引、筛选与实时关键词检索
     ========================================================================== */
  var cards = Array.prototype.slice.call(document.querySelectorAll("#cards .card"));
  var cardBySlug = {};
  cards.forEach(function (c) {
    var slug = c.getAttribute("data-slug");
    if (slug) cardBySlug[slug] = c;
  });

  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var catCards = Array.prototype.slice.call(document.querySelectorAll(".cat-card"));
  var searchInput = document.getElementById("pickSearch");
  var searchClear = document.getElementById("searchClear");
  var resultLine = document.getElementById("resultLine");
  var emptyState = document.getElementById("emptyState");

  function refreshCards() {
    var shown = 0;
    var q = searchQuery.trim().toLowerCase();

    cards.forEach(function (c) {
      var catMatch = activeFilter === "all" || c.getAttribute("data-cat") === activeFilter;
      var textMatch = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
      var visible = catMatch && textMatch;
      c.hidden = !visible;
      if (visible) shown++;
    });

    filterBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-filter") === activeFilter ? "true" : "false");
    });

    if (emptyState) emptyState.classList.toggle("show", shown === 0);
    if (resultLine) {
      var tpl = tr("dyn_result") || "Showing {s} of {t} picks";
      resultLine.textContent = tpl.replace("{s}", shown).replace("{t}", cards.length);
    }
    syncSpecTableVisibility();
  }

  filterBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      activeFilter = b.getAttribute("data-filter");
      refreshCards();
    });
  });

  catCards.forEach(function (b) {
    b.addEventListener("click", function () {
      activeFilter = b.getAttribute("data-filter");
      refreshCards();
      var target = document.getElementById("picks");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value;
      if (searchClear) searchClear.classList.toggle("show", searchQuery.length > 0);
      refreshCards();
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener("click", function () {
      searchInput.value = "";
      searchQuery = "";
      searchClear.classList.remove("show");
      refreshCards();
      searchInput.focus();
    });
  }

  /* ==========================================================================
     6. 精准 RAM 硬件预算遥测引擎（修复 MiB 解析 + 24 格像素进度条）
     ========================================================================== */
  var ramMeter = document.getElementById("ramMeter");
  var ramPct = document.getElementById("ramPct");
  var ramSummary = document.getElementById("ramSummary");
  var ramStatusPill = document.getElementById("ramStatusPill");
  var ramLed = document.getElementById("ramLed");
  var SEG_COUNT = 24;
  var meterSegs = [];

  if (ramMeter) {
    for (var s = 0; s < SEG_COUNT; s++) {
      var seg = document.createElement("span");
      seg.className = "ram-seg";
      ramMeter.appendChild(seg);
      meterSegs.push(seg);
    }
  }

  function getCardRamMb(card) {
    var attr = card.getAttribute("data-ram-mb");
    if (attr !== null && attr !== "") {
      var parsed = parseFloat(attr);
      if (!isNaN(parsed)) return parsed;
    }
    var fp = card.querySelector(".footprint span");
    if (!fp) return 0;
    var m = fp.textContent.match(/~?(\d+(?:\.\d+)?)\s*(MiB|MB|GiB|GB)/i);
    if (!m) return 0;
    var val = parseFloat(m[1]);
    var unit = m[2].toUpperCase();
    return (unit === "GB" || unit === "GIB") ? val * 1024 : val;
  }

  function syncCardSelectionVisual(card, isSelected) {
    card.classList.toggle("selected", isSelected);
    var btn = card.querySelector(".ram-pick-btn:not([data-preview])");
    if (btn) {
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.textContent = isSelected ? (tr("ram_added") || "✓ Added to stack") : (tr("ram_add") || "+ Add to RAM estimate");
    }
  }

  function updateRamTelemetry() {
    var totalMb = 0;
    var unmeasured = 0;

    selectedSlugs.forEach(function (slug) {
      var card = cardBySlug[slug];
      if (!card) return;
      var mb = getCardRamMb(card);
      if (mb > 0) totalMb += mb;
      else unmeasured++;
    });

    /* 系统可用预算按主机内存的 70%（保留 OS / 文件系统缓存余量）进行直观占比评估 */
    var usableBudget = hostRamMb * 0.7;
    var ratio = totalMb > 0 ? Math.min(1, totalMb / usableBudget) : 0;
    var pct = (totalMb / hostRamMb) * 100;
    var filled = totalMb > 0 ? Math.max(1, Math.round(ratio * SEG_COUNT)) : 0;
    var level = ratio > 0.65 ? "high" : (ratio > 0.35 ? "mid" : "ok");

    meterSegs.forEach(function (segEl, idx) {
      segEl.className = "ram-seg";
      if (idx < filled) {
        segEl.classList.add("on");
        if (level !== "ok") segEl.classList.add(level);
      }
    });

    if (ramPct) ramPct.textContent = pct.toFixed(1) + "%";

    var hostLabel = (hostRamMb / 1024) + " GB";
    var extra = unmeasured > 0
      ? (tr("ram_extra_unmeasured") || " (+{u} variable/CLI)").replace("{u}", unmeasured)
      : "";

    if (ramSummary) {
      var tpl = tr("ram_summary") || "Selected: <strong>{n}</strong> · Idle: <strong>~{mb} MiB</strong>{extra}";
      ramSummary.innerHTML = tpl
        .replace("{n}", selectedSlugs.size)
        .replace("{mb}", Math.round(totalMb))
        .replace("{extra}", extra);
    }

    if (ramStatusPill) {
      ramStatusPill.className = "ram-status-pill";
      if (selectedSlugs.size === 0) {
        ramStatusPill.textContent = tr("ram_status_empty") || "Select picks to estimate";
      } else if (level === "high") {
        ramStatusPill.classList.add("high");
        ramStatusPill.textContent = (tr("ram_status_high") || "Tight on {host} — set limits").replace("{host}", hostLabel);
      } else if (level === "mid") {
        ramStatusPill.classList.add("mid");
        ramStatusPill.textContent = (tr("ram_status_mid") || "Moderate load on {host}").replace("{host}", hostLabel);
      } else {
        ramStatusPill.textContent = (tr("ram_status_ok") || "Easy fit on {host}").replace("{host}", hostLabel);
      }
    }

    updateStackBar(totalMb);
    if (ramLed) {
      ramLed.className = "px-led";
      if (selectedSlugs.size > 0) {
        if (level === "high") ramLed.classList.add("warn", "pulse");
        else if (level === "mid") ramLed.classList.add("amber");
        else ramLed.classList.add("pulse");
      }
    }
  }

  function setSlugSelected(slug, on) {
    var card = cardBySlug[slug];
    if (!card || card.getAttribute("data-cat") === "guides") return;
    if (on) selectedSlugs.add(slug);
    else selectedSlugs.delete(slug);
    syncCardSelectionVisual(card, on);
  }

  /* 绑定每张工具卡片的选择按钮 */
  cards.forEach(function (card) {
    if (card.getAttribute("data-cat") === "guides") return;
    var slug = card.getAttribute("data-slug");
    var btn = card.querySelector(".ram-pick-btn:not([data-preview])");
    if (btn && slug) {
      btn.addEventListener("click", function () {
        setSlugSelected(slug, !selectedSlugs.has(slug));
        updateRamTelemetry();
      });
    }
  });

  /* 绑定主机内存档位（2GB / 4GB / 8GB）切换 */
  var tierBtns = Array.prototype.slice.call(document.querySelectorAll(".tier-btn"));
  tierBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      hostRamMb = parseInt(btn.getAttribute("data-tier"), 10) || 4096;
      tierBtns.forEach(function (t) {
        t.setAttribute("aria-pressed", t === btn ? "true" : "false");
      });
      updateRamTelemetry();
    });
  });

  /* 绑定预设一键装配 */
  document.querySelectorAll(".ram-preset-btn").forEach(function (pBtn) {
    pBtn.addEventListener("click", function () {
      selectedSlugs.forEach(function (s) { setSlugSelected(s, false); });
      selectedSlugs.clear();
      pBtn.getAttribute("data-preset").split(",").forEach(function (slug) {
        setSlugSelected(slug.trim(), true);
      });
      updateRamTelemetry();
    });
  });

  /* 清空与复制分享链接 */
  var ramClear = document.getElementById("ramClear");
  if (ramClear) {
    ramClear.addEventListener("click", function () {
      Array.from(selectedSlugs).forEach(function (s) { setSlugSelected(s, false); });
      selectedSlugs.clear();
      updateRamTelemetry();
    });
  }

  var ramShare = document.getElementById("ramShare");
  if (ramShare) {
    ramShare.addEventListener("click", function () {
      var url = new URL(window.location.href);
      var list = Array.from(selectedSlugs);
      if (list.length) url.searchParams.set("pick", list.join(","));
      else url.searchParams.delete("pick");
      url.hash = "picks";
      copyText(url.toString(), function () {
        showToast(tr("toast_link_copied") || "Share link copied ✓");
      });
    });
  }

  /* 解析 URL ?pick= 参数恢复选中组合 */
  try {
    var pickParam = new URLSearchParams(window.location.search).get("pick");
    if (pickParam) {
      pickParam.split(",").forEach(function (s) { setSlugSelected(s.trim(), true); });
    }
  } catch (e) {}

  /* ==========================================================================
     7. 预览弹窗（Compose 导出 + 单服务 YAML + Markdown 配置包预览）
     ========================================================================== */
  var modal = document.getElementById("packModal");
  var modalTitle = document.getElementById("packModalTitle");
  var modalPre = document.getElementById("packModalPre");
  var packCopyBtn = document.getElementById("packCopyBtn");
  var packDownloadBtn = document.getElementById("packDownloadBtn");
  var packCloseBtn = document.getElementById("packCloseBtn");

  function openModal(title, content, filename) {
    if (!modal || !modalTitle || !modalPre) return;
    modalTitle.textContent = title;
    modalPre.textContent = content;
    modalFilename = filename || "self-hosted-hub.txt";
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    if (packCloseBtn) packCloseBtn.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (packCopyBtn) {
    packCopyBtn.addEventListener("click", function () {
      copyText(modalPre.textContent, function () {
        showToast(tr("toast_copied") || "Copied to clipboard ✓");
      });
    });
  }

  if (packDownloadBtn) {
    packDownloadBtn.addEventListener("click", function () {
      var isYaml = /\.ya?ml$/i.test(modalFilename);
      triggerDownload(modalFilename, modalPre.textContent, isYaml ? "text/yaml;charset=utf-8" : "text/markdown;charset=utf-8");
      showToast(tr("toast_downloaded") || "File downloaded ✓");
    });
  }

  if (packCloseBtn) packCloseBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) {
      closeModal();
    }
  });

  /* 导出已选服务的完整 docker-compose.yml */
  var ramExport = document.getElementById("ramExport");
  if (ramExport) {
    ramExport.addEventListener("click", function () {
      var blocks = [];
      selectedSlugs.forEach(function (slug) {
        if (COMPOSE_SNIPPETS[slug]) blocks.push(COMPOSE_SNIPPETS[slug]);
      });
      var content = blocks.length
        ? "# naspicks — Generated docker-compose.yml (" + blocks.length + " services)\n# Starter template: adjust the volumes paths to your own disk layout before first boot.\n# All bindings default to 127.0.0.1; expose via Tailscale Serve or HTTPS proxy.\n\nservices:\n" + blocks.join("\n\n") + "\n"
        : (tr("compose_empty") || "# Please select at least one Docker service card above first.");
      openModal(
        blocks.length ? "docker-compose.yml (" + blocks.length + " services)" : "docker-compose.yml",
        content,
        "docker-compose.yml"
      );
      if (typeof window.hubTrack === "function") {
        window.hubTrack("compose_export", { service_count: blocks.length, services: Array.from(selectedSlugs).join(",") });
      }
    });
  }

  /* 单个服务卡片的 YAML 快捷查看 */
  document.querySelectorAll("[data-yaml]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var slug = btn.getAttribute("data-yaml");
      if (!COMPOSE_SNIPPETS[slug]) return;
      var yaml = "# Self-Hosted Hub — " + slug + " snippet\nservices:\n" + COMPOSE_SNIPPETS[slug] + "\n";
      openModal(slug + "-compose.yml", yaml, slug + "-compose.yml");
      if (typeof window.hubTrack === "function") {
        window.hubTrack("yaml_snippet_view", { service: slug });
      }
    });
  });

  /* Markdown 配置包下载与在线预览（彻底修复原版闭包访问不到 packs 的 Bug） */
  document.querySelectorAll("[data-download]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-download");
      if (!PACKS[key]) return;
      triggerDownload("self-hosted-hub-" + key + ".md", PACKS[key], "text/markdown;charset=utf-8");
      showToast(tr("toast_downloaded") || "File downloaded ✓");
      if (typeof window.hubTrack === "function") {
        window.hubTrack("pack_download", { pack: key });
      }
      var origKey = btn.getAttribute("data-i18n");
      btn.textContent = tr("dyn_done") || "Downloaded ✓";
      setTimeout(function () {
        var v = tr(origKey);
        if (v !== null) btn.textContent = v;
      }, 2400);
    });
  });

  document.querySelectorAll("[data-preview]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-preview");
      if (!PACKS[key]) return;
      openModal("self-hosted-hub-" + key + ".md", PACKS[key], "self-hosted-hub-" + key + ".md");
      if (typeof window.hubTrack === "function") {
        window.hubTrack("pack_preview", { pack: key });
      }
    });
  });

  /* ==========================================================================
     8. Hero 像素插画展柜轮播（支持触摸、按钮、计数、键盘与柔和自动播放）
     ========================================================================== */
  var track = document.getElementById("carouselTrack");
  var dotsBox = document.getElementById("carouselDots");
  var slideCounter = document.getElementById("slideCounter");
  var showcaseFrame = document.getElementById("showcaseFrame");

  if (track && dotsBox) {
    var totalSlides = track.children.length;
    var dots = [];
    var currentSlide = 0;
    var autoTimer = null;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function goToSlide(idx) {
      var nextIdx = ((idx % totalSlides) + totalSlides) % totalSlides;
      track.scrollTo({ left: nextIdx * track.clientWidth, behavior: "smooth" });
    }

    function syncSlideUi() {
      var w = track.clientWidth || 1;
      currentSlide = Math.max(0, Math.min(totalSlides - 1, Math.round(track.scrollLeft / w)));
      dots.forEach(function (d, j) {
        d.setAttribute("aria-current", j === currentSlide ? "true" : "false");
      });
      slotBtns.forEach(function (sBtn, j) {
        sBtn.setAttribute("aria-current", j === currentSlide ? "true" : "false");
      });
      if (slideCounter) {
        slideCounter.textContent = "0" + (currentSlide + 1) + " / 0" + totalSlides;
      }
    }

    var slotBtns = Array.prototype.slice.call(document.querySelectorAll("#cartridgeSlots .slot-btn"));
    slotBtns.forEach(function (sBtn) {
      sBtn.addEventListener("click", function () {
        var idx = parseInt(sBtn.getAttribute("data-slide"), 10) || 0;
        goToSlide(idx);
      });
    });

    for (var i = 0; i < totalSlides; i++) {
      var dotBtn = document.createElement("button");
      dotBtn.type = "button";
      dotBtn.setAttribute("aria-label", "Slide " + (i + 1));
      (function (idx) {
        dotBtn.addEventListener("click", function () { goToSlide(idx); });
      })(i);
      dotsBox.appendChild(dotBtn);
      dots.push(dotBtn);
    }

    track.addEventListener("scroll", function () { requestAnimationFrame(syncSlideUi); }, { passive: true });
    syncSlideUi();

    var prevBtn = document.getElementById("carPrev");
    var nextBtn = document.getElementById("carNext");
    if (prevBtn) prevBtn.addEventListener("click", function () { goToSlide(currentSlide - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goToSlide(currentSlide + 1); });

    function startAuto() {
      if (reduceMotion) return;
      stopAuto();
      autoTimer = setInterval(function () { goToSlide(currentSlide + 1); }, 5500);
    }
    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    if (showcaseFrame) {
      showcaseFrame.addEventListener("mouseenter", stopAuto);
      showcaseFrame.addEventListener("mouseleave", startAuto);
      showcaseFrame.addEventListener("focusin", stopAuto);
      showcaseFrame.addEventListener("focusout", startAuto);
    }
    startAuto();
  }

  /* ==========================================================================
     9. 语言切换应用与初始化
     ========================================================================== */
  function applyLang(lang, save) {
    if (SUPPORTED.indexOf(lang) === -1) lang = "en";
    currentLang = lang;
    document.documentElement.setAttribute("lang", lang);

    var sel = document.getElementById("langSelect");
    if (sel) {
      sel.value = lang;
      sel.setAttribute("aria-label", tr("aria_lang") || "Language");
    }

    var seg = document.querySelector(".seg");
    if (seg) seg.setAttribute("aria-label", tr("aria_filter") || "Filter picks");

    if (searchInput) {
      searchInput.placeholder = tr("search_ph") || "Search tools, tags, replaces...";
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      var key = el.getAttribute("data-i18n");
      var v = tr(key);
      if (v !== null) el.textContent = v;
    });

    /* 重新同步已选中卡片按钮文案、筛选计数与 RAM 遥测 */
    cards.forEach(function (card) {
      if (card.getAttribute("data-cat") === "guides") return;
      var slug = card.getAttribute("data-slug");
      syncCardSelectionVisual(card, selectedSlugs.has(slug));
    });

    var mt = tr("meta_title");
    if (mt) document.title = mt;

    refreshCards();
    updateRamTelemetry();
    buildSpecTable();
    updateSavings(false);

    if (save) {
      try { localStorage.setItem("hub-lang", lang); } catch (e) {}
    }
  }

  /* ==========================================================================
     9.5 极客规格表视图切换、年度云订阅省钱计算器与 Motion 滚动入场
     ========================================================================== */
  var cardsContainer = document.getElementById("cards");
  var specTableWrap = document.getElementById("specTableWrap");
  var specTableBody = document.getElementById("specTableBody");
  var viewCardsBtn = document.getElementById("viewCardsBtn");
  var viewTableBtn = document.getElementById("viewTableBtn");

  function buildSpecTable() {
    if (!specTableBody) return;
    specTableBody.innerHTML = "";
    cards.forEach(function (card) {
      var slug = card.getAttribute("data-slug") || "";
      var cat = card.getAttribute("data-cat") || "";
      var title = (card.querySelector("h3") || {}).textContent || slug;
      var badge = (card.querySelector(".ram-badge") || {}).textContent || "-";
      var limit = card.getAttribute("data-limit") || "-";
      var rep = card.querySelector(".replaces-tag");
      var one = card.querySelector(".one-liner");
      var repText = rep ? rep.textContent : (one ? one.textContent : "");
      var watchEl = card.querySelector(".watch span");
      var watchText = watchEl ? watchEl.textContent : "";
      var guideUrl = card.getAttribute("data-guide-url");

      var trEl = document.createElement("tr");
      trEl.setAttribute("data-slug", slug);
      trEl.hidden = card.hidden;

      var td1 = document.createElement("td");
      td1.innerHTML = '<span class="spec-name"></span>';
      td1.querySelector(".spec-name").textContent = title;

      var td2 = document.createElement("td");
      td2.className = "spec-mono";
      td2.textContent = badge;

      var td3 = document.createElement("td");
      td3.className = "spec-mono";
      td3.textContent = limit;

      var td4 = document.createElement("td");
      td4.textContent = repText;

      var td5 = document.createElement("td");
      td5.textContent = watchText;

      var td6 = document.createElement("td");
      td6.className = "spec-actions";
      if (cat === "guides" && guideUrl) {
        var link = document.createElement("a");
        link.className = "card-yaml-btn";
        link.style.textDecoration = "none";
        link.href = guideUrl;
        link.textContent = "Guide →";
        td6.appendChild(link);
      } else {
        var toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "card-yaml-btn";
        var isSel = selectedSlugs.has(slug);
        toggleBtn.textContent = isSel ? "✓ Stack" : "+ Stack";
        if (isSel) {
          toggleBtn.style.background = "var(--amber)";
          toggleBtn.style.color = "var(--amber-btn-ink)";
        }
        toggleBtn.addEventListener("click", function () {
          setSlugSelected(slug, !selectedSlugs.has(slug));
          updateRamTelemetry();
          buildSpecTable();
        });
        td6.appendChild(toggleBtn);
        if (COMPOSE_SNIPPETS[slug]) {
          var yBtn = document.createElement("button");
          yBtn.type = "button";
          yBtn.className = "card-yaml-btn";
          yBtn.textContent = "YAML";
          yBtn.addEventListener("click", function () {
            openModal(slug + "-compose.yml", "# Self-Hosted Hub — " + slug + "\nservices:\n" + COMPOSE_SNIPPETS[slug] + "\n", slug + "-compose.yml");
          });
          td6.appendChild(yBtn);
        }
      }

      trEl.appendChild(td1);
      trEl.appendChild(td2);
      trEl.appendChild(td3);
      trEl.appendChild(td4);
      trEl.appendChild(td5);
      trEl.appendChild(td6);
      specTableBody.appendChild(trEl);
    });
  }

  function syncSpecTableVisibility() {
    if (!specTableBody) return;
    Array.prototype.forEach.call(specTableBody.querySelectorAll("tr"), function (row) {
      var card = cardBySlug[row.getAttribute("data-slug")];
      if (card) row.hidden = card.hidden;
    });
  }

  function setViewMode(mode) {
    var isTable = mode === "table";
    if (cardsContainer) cardsContainer.classList.toggle("hidden-view", isTable);
    if (specTableWrap) specTableWrap.classList.toggle("show", isTable);
    if (viewCardsBtn) viewCardsBtn.setAttribute("aria-pressed", isTable ? "false" : "true");
    if (viewTableBtn) viewTableBtn.setAttribute("aria-pressed", isTable ? "true" : "false");
    if (isTable) buildSpecTable();
    if (typeof window.hubTrack === "function") {
      window.hubTrack("view_mode_toggle", { mode: mode });
    }
  }

  if (viewCardsBtn) viewCardsBtn.addEventListener("click", function () { setViewMode("cards"); });
  if (viewTableBtn) viewTableBtn.addEventListener("click", function () { setViewMode("table"); });

  /* 年度云订阅省钱计算器（带数字平滑跳动动效） */
  var savChips = Array.prototype.slice.call(document.querySelectorAll("#savingsGrid .sav-chip"));
  var savTotalEl = document.getElementById("savingsTotal");
  var savRamEl = document.getElementById("savingsRamNote");
  var savRoiEl = document.getElementById("savingsRoi");
  var shownSavings = 360;
  var savAnimFrame = null;

  function animateSavingsNumber(target) {
    if (!savTotalEl) return;
    if (savAnimFrame) cancelAnimationFrame(savAnimFrame);
    var start = shownSavings;
    var diff = target - start;
    if (diff === 0) {
      savTotalEl.textContent = "$" + target + " / yr";
      return;
    }
    var startTime = performance.now();
    var dur = 260;
    function step(now) {
      var p = Math.min(1, (now - startTime) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var cur = Math.round(start + diff * eased);
      savTotalEl.textContent = "$" + cur + " / yr";
      if (p < 1) savAnimFrame = requestAnimationFrame(step);
      else shownSavings = target;
    }
    savAnimFrame = requestAnimationFrame(step);
  }

  function updateSavings(animate) {
    if (!savChips.length) return;
    var yearly = 0;
    var mb = 0;
    var count = 0;
    savChips.forEach(function (chip) {
      if (chip.getAttribute("aria-pressed") === "true") {
        yearly += parseInt(chip.getAttribute("data-cost"), 10) || 0;
        mb += parseInt(chip.getAttribute("data-mb"), 10) || 0;
        count++;
      }
    });

    if (animate) animateSavingsNumber(yearly);
    else {
      shownSavings = yearly;
      if (savTotalEl) savTotalEl.textContent = "$" + yearly + " / yr";
    }

    if (savRamEl) {
      savRamEl.textContent = count > 0
        ? (tr("sav_ram_note") || "Requires only ~{mb} MiB idle RAM on your N100 box").replace("{mb}", mb)
        : (tr("sav_ram_zero") || "Toggle any subscription above to calculate yearly savings");
    }

    if (savRoiEl) {
      if (yearly > 0) {
        var days = Math.max(1, Math.round((9 / yearly) * 365));
        savRoiEl.textContent = (tr("sav_roi") || "Full $9 pack pays for itself in {days} days").replace("{days}", days);
      } else {
        savRoiEl.textContent = tr("sav_roi_zero") || "One-time $9 pack · zero recurring fees";
      }
    }
  }

  savChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var next = chip.getAttribute("aria-pressed") !== "true";
      chip.setAttribute("aria-pressed", next ? "true" : "false");
      updateSavings(true);
      if (typeof window.hubTrack === "function") {
        window.hubTrack("savings_calc_interact", { service: chip.getAttribute("data-slug"), enabled: next });
      }
    });
  });

  /* Motion 滚动触发阶梯入场（支持优雅降级与 prefers-reduced-motion） */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  var savedLang = null;
  try { savedLang = localStorage.getItem("hub-lang"); } catch (e) {}
  applyLang(savedLang && SUPPORTED.indexOf(savedLang) !== -1 ? savedLang : "en", false);

  var langSelect = document.getElementById("langSelect");
  if (langSelect) {
    langSelect.addEventListener("change", function () {
      applyLang(this.value, true);
    });
  }

  /* ==========================================================================
     10. 顶部阅读进度条、回到顶部与导航 Scroll Spy
     ========================================================================== */
  var readProgress = document.getElementById("readProgress");
  var backTop = document.getElementById("backTop");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[data-section]"));
  var watchedSections = navLinks.map(function (a) {
    return { link: a, el: document.getElementById(a.getAttribute("data-section")) };
  }).filter(function (item) { return !!item.el; });

  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function onScroll() {
    var scrollY = window.scrollY || window.pageYOffset;
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (readProgress) {
      readProgress.style.width = (maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0) + "%";
    }
    if (backTop) {
      backTop.classList.toggle("show", scrollY > 460);
    }

    var currentId = "";
    var offset = 130;
    watchedSections.forEach(function (item) {
      if (item.el.getBoundingClientRect().top <= offset) {
        currentId = item.el.id;
      }
    });
    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-section") === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ==========================================================================
     11. naspicks 改版：粒子首屏 + Hero 搜索 + 场景标签 + 底部套餐条
     ========================================================================== */
  /* 场景标签：从 data-tags 渲染到卡片底部 */
  cards.forEach(function (card) {
    var tags = (card.getAttribute("data-tags") || "").split(",").map(function (t) { return t.trim(); }).filter(Boolean);
    if (!tags.length) return;
    var foot = card.querySelector(".card-body");
    if (!foot) return;
    var row = document.createElement("div");
    row.className = "scenario-tags";
    row.setAttribute("aria-hidden", "true");
    tags.forEach(function (t) {
      var chip = document.createElement("span");
      chip.className = "scenario-tag";
      chip.textContent = t;
      row.appendChild(chip);
    });
    foot.appendChild(row);
  });

  /* 底部套餐条 */
  var stackBar = document.getElementById("stackBar");
  var stackInfo = document.getElementById("stackInfo");
  var stackGen = document.getElementById("stackGen");
  function updateStackBar(totalMb) {
    if (!stackBar) return;
    var n = selectedSlugs.size;
    stackBar.classList.toggle("show", n > 0);
    document.body.classList.toggle("stack-open", n > 0);
    if (stackInfo && n > 0) {
      var tpl = tr("stack_info") || "<strong>{n}</strong> selected · ~<strong>{mb} MiB</strong> idle";
      stackInfo.innerHTML = tpl.replace("{n}", n).replace("{mb}", Math.round(totalMb || 0));
    }
  }
  if (stackGen) {
    stackGen.addEventListener("click", function () {
      var exp = document.getElementById("ramExport");
      if (exp) exp.click();
    });
  }

  /* Hero 胶囊搜索：同步到目录搜索并滚动定位 */
  var heroSearch = document.getElementById("heroSearch");
  var heroSearchForm = document.getElementById("heroSearchForm");
  if (heroSearch && searchInput) {
    heroSearch.addEventListener("input", function () {
      searchInput.value = heroSearch.value;
      searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
  if (heroSearchForm) {
    heroSearchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var picks = document.getElementById("picks");
      if (picks) picks.scrollIntoView({ behavior: "smooth" });
    });
  }
  if (heroSearch) {
    var applyHeroPh = function () { heroSearch.placeholder = tr("hero_search_ph") || heroSearch.placeholder; };
    applyHeroPh();
    var langSel2 = document.getElementById("langSelect");
    if (langSel2) langSel2.addEventListener("change", applyHeroPh);
  }

  updateRamTelemetry();

  /* 粒子首屏（Canvas 2D 手写，零依赖） */
  (function initParticles() {
    var canvas = document.getElementById("heroParticles");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var hero = canvas.parentElement;
    var pauseBtn = document.getElementById("particlePause");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var W = 0, H = 0, pts = [], raf = null, running = false, userPaused = false, inView = true;
    var mouse = { x: -9999, y: -9999 };

    function colors() {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      return dark ? ["255,236,205", "240,180,92"] : ["90,110,130", "184,116,20"];
    }
    /* 灯光锥：夜版浮尘只在台灯光锥区域密（锥心约在画面 60% / 58% 处） */
    function coneBoost(x, y) {
      var cx = W * 0.60, cy = H * 0.58, rx = Math.max(60, W * 0.24), ry = Math.max(60, H * 0.34);
      var d = Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2);
      return d < 1 ? (1 - d) : 0;
    }
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = hero.clientWidth; H = hero.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var area = W * H;
      var count = Math.round(area / 18000);
      count = Math.max(30, Math.min(110, count));
      if (W < 720) count = Math.round(count / 2);
      pts = [];
      for (var i = 0; i < count; i++) {
        var inCone = Math.random() < 0.55;
        var ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random());
        pts.push({
          x: inCone ? W * 0.60 + Math.cos(ang) * rr * W * 0.24 : Math.random() * W,
          y: inCone ? H * 0.58 + Math.sin(ang) * rr * H * 0.34 : Math.random() * H,
          r: Math.random() < 0.1 ? 2.5 + Math.random() * 0.5 : 0.8 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
          ph: Math.random() * Math.PI * 2, gold: Math.random() < 0.25
        });
      }
    }
    function draw(t) {
      var cols = colors();
      ctx.clearRect(0, 0, W, H);
      pts.forEach(function (p) {
        p.x += p.vx + Math.sin(t / 2400 + p.ph) * 0.08;
        p.y += p.vy + Math.cos(t / 2800 + p.ph) * 0.08;
        if (!isTouch) {
          var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < 120 * 120 && d2 > 0.01) {
            var d = Math.sqrt(d2), f = (120 - d) / 120 * 0.6;
            p.x += (dx / d) * f; p.y += (dy / d) * f;
          }
        }
        if (p.x < -4) p.x = W + 4; if (p.x > W + 4) p.x = -4;
        if (p.y < -4) p.y = H + 4; if (p.y > H + 4) p.y = -4;
        var darkNow = document.documentElement.getAttribute("data-theme") === "dark";
        var boost = coneBoost(p.x, p.y);
        var a = (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t / 1600 + p.ph))) * (darkNow ? (0.22 + 0.78 * boost) : (0.55 + 0.45 * boost));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + (p.gold ? cols[1] : cols[0]) + "," + a.toFixed(3) + ")";
        ctx.fill();
      });
    }
    function loop(t) { draw(t); raf = requestAnimationFrame(loop); }
    function start() { if (!running && !reduce && !userPaused && inView) { running = true; raf = requestAnimationFrame(loop); } }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }

    resize();
    if (reduce) { draw(0); }
    else { start(); }

    window.addEventListener("resize", function () { resize(); if (reduce || userPaused) draw(0); });
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("mouseleave", function () { mouse.x = -9999; mouse.y = -9999; });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (inView) start(); else stop();
      }, { threshold: 0.02 }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    new MutationObserver(function () { if (reduce || userPaused) draw(0); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    if (pauseBtn) {
      if (reduce) pauseBtn.style.display = "none";
      pauseBtn.addEventListener("click", function () {
        userPaused = !userPaused;
        pauseBtn.setAttribute("aria-pressed", userPaused ? "true" : "false");
        pauseBtn.textContent = userPaused ? (tr("fx_resume") || "Resume motion") : (tr("fx_pause") || "Pause motion");
        if (userPaused) stop(); else start();
      });
    }
  })();

})();
