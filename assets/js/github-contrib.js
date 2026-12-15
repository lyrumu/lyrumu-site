/* github-contrib.js — About 页 GitHub 年度贡献图（可切换年份 + 当年贡献数）
   ---------------------------------------------------------------
   - 数据源：github-contributions-api.jogruber.de（CORS 全开，可前端直连）
     GET /v4/{user}?y=all
     → { total: { "2025": 3, "2026": 255 },
         contributions: [{ date: "YYYY-MM-DD", count: n, level: 0-4 }, ...] }
   - 注意：返回数组按年份分块、非全局时间序（2026 全年在前），必须按 date 排序
   - 渲染：年份 tab（新年在前，默认当年）+ 贡献数行（当年显示 "this year"）+
     GitHub 官方绿格子图（53 周 × 7 天，周日开头；当年含未来日期的 0 值格，与 GitHub 一致）
   - 加载：首次请求显示骨架；成功数据缓存到 localStorage，刷新时
     先渲染缓存再后台更新，避免回退到旧版静态图
   --------------------------------------------------------------- */
(function () {
  "use strict";

  const root = document.querySelector(".gh-contrib");
  if (!root) return;

  const user = root.getAttribute("data-user") || "lyrumu";
  const API = "https://github-contributions-api.jogruber.de/v4/" + user + "?y=all";
  const CACHE_KEY = "github-contributions:" + user;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (cached) render(cached);
  } catch (_err) {
    // localStorage 被禁用或缓存损坏时继续走网络请求
  }

  root.setAttribute("aria-busy", "true");
  fetch(API)
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      if (!render(data)) throw new Error("Invalid contribution data");
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch (_err) {
        // 缓存不可用不影响当前页面
      }
    })
    .catch(function (err) {
      root.setAttribute("aria-busy", "false");
      if (!root.classList.contains("is-ready")) {
        root.textContent = "GitHub contribution data is temporarily unavailable.";
        root.classList.add("is-error");
      }
      if (window.console) {
        console.warn("[github-contrib] API failed:", err);
      }
    });

  function render(data) {
    const totals = (data && data.total) || {};
    const days = (Array.isArray(data && data.contributions) ? data.contributions : [])
      .filter(function (d) { return d && /^\d{4}-\d{2}-\d{2}$/.test(d.date); })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    const years = Object.keys(totals).map(Number)
      .filter(function (y) { return Number.isInteger(y) && y >= 2000 && y <= 2100; })
      .sort(function (a, b) { return b - a; }); // 新年份在前
    if (!years.length || !days.length) return false;

    const currentYear = new Date().getFullYear();
    const selected = years.includes(currentYear) ? currentYear : years[0];

    // 只在数据有效时替换骨架或旧缓存视图
    root.textContent = "";
    root.classList.add("is-ready");
    root.classList.remove("is-error");
    root.setAttribute("aria-busy", "false");

    const tabs = buildTabs(years, selected);
    let count = buildCount(selected, totals, currentYear);
    let chart = buildChart(days, selected);
    const legend = buildLegend();

    root.appendChild(tabs);
    root.appendChild(count);
    root.appendChild(chart);
    root.appendChild(legend);

    // 年份切换：替换计数行 + 格子图（filter 重建，量级 ≤400 格，无需虚拟化）
    tabs.addEventListener("click", function (e) {
      const btn = e.target.closest(".gh-contrib-tab");
      if (!btn || btn.classList.contains("is-active")) return;
      const year = Number(btn.getAttribute("data-year"));
      const active = tabs.querySelector(".gh-contrib-tab.is-active");
      if (active) {
        active.classList.remove("is-active");
        active.setAttribute("aria-pressed", "false");
      }
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");

      const nextCount = buildCount(year, totals, currentYear);
      root.replaceChild(nextCount, count);
      count = nextCount;

      const nextChart = buildChart(days, year);
      root.replaceChild(nextChart, chart);
      chart = nextChart;
    });

    return true;
  }

  /* 年份 tab（新年份在前） */
  function buildTabs(years, selected) {
    const wrap = document.createElement("div");
    wrap.className = "gh-contrib-tabs";
    years.forEach(function (y) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gh-contrib-tab" + (y === selected ? " is-active" : "");
      b.setAttribute("data-year", y);
      b.setAttribute("aria-pressed", y === selected ? "true" : "false");
      b.textContent = y;
      wrap.appendChild(b);
    });
    return wrap;
  }

  /* 贡献数行：当年 → "this year"，往年 → "in YYYY" */
  function buildCount(year, totals, currentYear) {
    const p = document.createElement("p");
    p.className = "gh-contrib-count";
    const n = typeof totals[year] === "number" ? totals[year] : 0;
    const label = year === currentYear ? "this year" : "in " + year;
    const strong = document.createElement("strong");
    strong.textContent = Number(n).toLocaleString("en-US");
    p.appendChild(strong);
    p.appendChild(document.createTextNode(" contributions " + label));
    return p;
  }

  /* 格子图：53 周 × 7 天，CSS Grid 显式定位（列 1 = 周几标签，行 1 = 月份标签） */
  function buildChart(days, year) {
    const wrap = document.createElement("div");
    wrap.className = "gh-contrib-scroll";

    const yearDays = days.filter(function (d) {
      return Number(d.date.slice(0, 4)) === year;
    });
    if (!yearDays.length) {
      const empty = document.createElement("p");
      empty.className = "gh-contrib-count";
      empty.textContent = "No contribution data for " + year + ".";
      wrap.appendChild(empty);
      return wrap;
    }

    // 起点回退到第一天的本周周日（与 GitHub 日历对齐）
    const start = parseDate(yearDays[0].date);
    start.setDate(start.getDate() - start.getDay());

    const last = parseDate(yearDays[yearDays.length - 1].date);
    const weeks = Math.min(60, Math.max(1, Math.floor((last - start) / 86400000 / 7) + 1));

    const grid = document.createElement("div");
    grid.className = "gh-contrib-chart";
    grid.setAttribute("aria-hidden", "true");
    grid.style.gridTemplateColumns = "auto repeat(" + weeks + ", var(--gh-cell))";

    // 月份标签：某列首格进入新月份时标注；最后一列放不下就跳过（只同步月份）
    const colFirst = {}; // col -> 该列第一天的 Date
    yearDays.forEach(function (d) {
      const dt = parseDate(d.date);
      const col = weekCol(dt, start);
      if (!(col in colFirst)) colFirst[col] = dt;
    });
    let lastMonth = -1;
    Object.keys(colFirst).map(Number).forEach(function (col) {
      const m = colFirst[col].getMonth();
      if (m !== lastMonth) {
        if (col < weeks - 1) {
          addLabel(grid, MONTHS[m], "gh-contrib-month", 1, col + 2);
        }
        lastMonth = m;
      }
    });

    // 周几标签：Mon / Wed / Fri（窄屏由 CSS 隐藏）
    [1, 3, 5].forEach(function (row) {
      addLabel(grid, WEEKDAYS[row], "gh-contrib-wday", row + 2, 1);
    });

    yearDays.forEach(function (d) {
      const dt = parseDate(d.date);
      const col = weekCol(dt, start);
      if (col < 0 || col >= weeks) return;
      const level = Math.min(4, Math.max(0, Math.floor(Number(d.level)) || 0));
      const count = Number.isFinite(Number(d.count)) ? Math.max(0, Math.floor(Number(d.count))) : 0;
      const cell = document.createElement("span");
      cell.className = "gh-day";
      cell.setAttribute("data-level", String(level));
      cell.title =
        (count === 0
          ? "No contributions"
          : count + (count === 1 ? " contribution" : " contributions")) +
        " on " + MONTHS[dt.getMonth()] + " " + dt.getDate() + ", " + dt.getFullYear();
      cell.style.gridRow = dt.getDay() + 2;
      cell.style.gridColumn = col + 2;
      grid.appendChild(cell);
    });

    wrap.appendChild(grid);
    return wrap;
  }

  /* Less / More 图例（复用 .gh-day 配色） */
  function buildLegend() {
    const wrap = document.createElement("div");
    wrap.className = "gh-contrib-legend";
    const less = document.createElement("span");
    less.className = "gh-contrib-legend-label";
    less.textContent = "Less";
    wrap.appendChild(less);

    for (let level = 0; level <= 4; level++) {
      const cell = document.createElement("span");
      cell.className = "gh-day";
      cell.setAttribute("data-level", String(level));
      wrap.appendChild(cell);
    }

    const more = document.createElement("span");
    more.className = "gh-contrib-legend-label";
    more.textContent = "More";
    wrap.appendChild(more);
    return wrap;
  }

  function addLabel(grid, text, cls, row, col) {
    const el = document.createElement("span");
    el.className = cls;
    el.textContent = text;
    el.style.gridRow = row;
    el.style.gridColumn = col;
    grid.appendChild(el);
  }

  function weekCol(dt, start) {
    return Math.floor((dt - start) / 86400000 / 7);
  }

  // 本地时区解析，避免 Date 构造器按 UTC 解析日期串造成的偏移
  function parseDate(s) {
    return new Date(s + "T00:00:00");
  }
})();
