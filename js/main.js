(function () {
  "use strict";

  var STORAGE_KEY = "interest-museum:v1";
  var CUSTOM_COVER = "__custom__";
  var defaults = window.MUSEUM_DATA;
  var data = load();
  var activeCategory = "all";
  var editingIndex = null;

  var catalog = document.getElementById("catalog");
  var filters = document.getElementById("filters");
  var emptyState = document.getElementById("emptyState");
  var curatorPanel = document.getElementById("curatorPanel");
  var curateToggle = document.getElementById("curateToggle");
  var statusLine = document.getElementById("curatorStatus");

  var exhibitForm = document.getElementById("exhibitForm");
  var fieldCategory = document.getElementById("fieldCategory");
  var fieldTitle = document.getElementById("fieldTitle");
  var fieldMeta = document.getElementById("fieldMeta");
  var fieldCover = document.getElementById("fieldCover");
  var fieldCoverCustom = document.getElementById("fieldCoverCustom");
  var fieldNote = document.getElementById("fieldNote");
  var exhibitFormTitle = document.getElementById("exhibitFormTitle");
  var exhibitSubmit = document.getElementById("exhibitSubmit");
  var exhibitCancel = document.getElementById("exhibitCancel");

  var textForm = document.getElementById("textForm");
  var fieldName = document.getElementById("fieldName");
  var fieldCurator = document.getElementById("fieldCurator");
  var fieldIntro = document.getElementById("fieldIntro");
  var fieldMotto = document.getElementById("fieldMotto");
  var fieldAbout = document.getElementById("fieldAbout");

  function $(id) {
    return document.getElementById(id);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function load() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (err) {
      /* 本地存储不可用时退回默认数据 */
    }
    return clone(defaults);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      return false;
    }
  }

  function say(message) {
    statusLine.textContent = message;
  }

  function findCategory(id) {
    return data.categories.filter(function (c) {
      return c.id === id;
    })[0];
  }

  function countByCategory(id) {
    return data.exhibits.filter(function (item) {
      return item.category === id;
    }).length;
  }

  function safeCoverSrc(src) {
    if (typeof src !== "string") return "";
    var value = src.trim();
    if (/^(https?:)?\/\//i.test(value)) return value;
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return "";
    return value;
  }

  /* ---------- 渲染 ---------- */

  function renderText() {
    var museum = data.museum;
    document.title = museum.name;
    document.querySelectorAll("[data-bind]").forEach(function (node) {
      var path = node.getAttribute("data-bind").split(".");
      node.textContent = (data[path[0]] && data[path[0]][path[1]]) || "";
    });

    var about = $("aboutText");
    about.textContent = "";
    (museum.about || []).forEach(function (paragraph) {
      about.appendChild(el("p", null, paragraph));
    });
  }

  function renderStats() {
    var stats = $("stats");
    stats.textContent = "";
    var rows = [["馆藏总数", data.exhibits.length]];
    data.categories.forEach(function (category) {
      rows.push([category.label, countByCategory(category.id)]);
    });
    rows.forEach(function (row) {
      stats.appendChild(el("dt", null, row[0]));
      stats.appendChild(el("dd", null, pad(row[1])));
    });
  }

  function renderFilters() {
    filters.textContent = "";
    var options = [{ id: "all", label: "全部" }].concat(data.categories);
    options.forEach(function (option) {
      var count =
        option.id === "all" ? data.exhibits.length : countByCategory(option.id);
      var button = el("button", "filter");
      button.type = "button";
      button.setAttribute("aria-pressed", String(option.id === activeCategory));
      button.appendChild(document.createTextNode(option.label));
      button.appendChild(el("span", "filter__count", pad(count)));
      button.addEventListener("click", function () {
        setCategory(option.id);
      });
      filters.appendChild(button);
    });
  }

  function buildItem(item, index, number) {
    var li = el("li", "catalog__item");

    var no = el("div", "catalog__no");
    no.appendChild(el("span", null, number));
    if (item.sample) no.appendChild(el("span", "catalog__tag", "示例"));
    li.appendChild(no);

    var figure = el("figure", "catalog__figure");
    var img = el("img");
    img.alt = "《" + item.title + "》封面";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", function () {
      img.remove();
      figure.classList.add("is-missing");
    });
    img.src = safeCoverSrc(item.cover);
    figure.appendChild(img);
    li.appendChild(figure);

    var body = el("div", "catalog__body");
    body.appendChild(el("h3", "catalog__title", item.title));
    if (item.meta) body.appendChild(el("p", "catalog__meta", item.meta));
    if (item.note) body.appendChild(el("p", "catalog__note", item.note));
    li.appendChild(body);

    var tools = el("div", "catalog__tools");
    var edit = el("button", "linkish", "编辑");
    edit.type = "button";
    edit.addEventListener("click", function () {
      startEdit(index);
    });
    var remove = el("button", "linkish", "删除");
    remove.type = "button";
    remove.addEventListener("click", function () {
      removeExhibit(index);
    });
    tools.appendChild(edit);
    tools.appendChild(remove);
    li.appendChild(tools);

    return li;
  }

  function renderCatalog() {
    catalog.textContent = "";
    var counters = {};
    var visible = 0;

    data.exhibits.forEach(function (item, index) {
      counters[item.category] = (counters[item.category] || 0) + 1;
      if (activeCategory !== "all" && item.category !== activeCategory) return;
      visible++;
      var category = findCategory(item.category);
      var prefix = category ? category.code : "展";
      catalog.appendChild(
        buildItem(item, index, prefix + " · " + pad(counters[item.category]))
      );
    });

    emptyState.hidden = visible > 0;
  }

  function renderAll() {
    renderText();
    renderStats();
    renderFilters();
    renderCatalog();
  }

  function syncHash() {
    try {
      history.replaceState(
        null,
        "",
        location.pathname +
          location.search +
          (activeCategory === "all" ? "" : "#" + activeCategory)
      );
    } catch (err) {
      /* file:// 下替换地址可能不被允许，忽略即可 */
    }
  }

  function setCategory(id) {
    activeCategory = id;
    syncHash();
    renderFilters();
    renderCatalog();
  }

  /* ---------- 策展模式 ---------- */

  function setCurating(on) {
    document.body.classList.toggle("is-curating", on);
    curatorPanel.hidden = !on;
    curateToggle.textContent = on ? "退出策展模式" : "进入策展模式";
    curateToggle.setAttribute("aria-expanded", String(on));
    if (on) {
      fillSelects();
      fillTextForm();
      say("");
    } else {
      cancelEdit();
    }
  }

  function fillSelects() {
    var categoryValue = fieldCategory.value;
    fieldCategory.textContent = "";
    data.categories.forEach(function (category) {
      fieldCategory.appendChild(new Option(category.label, category.id));
    });
    if (categoryValue) fieldCategory.value = categoryValue;

    var coverValue = fieldCover.value;
    fieldCover.textContent = "";
    data.covers.forEach(function (cover) {
      fieldCover.appendChild(new Option(cover.label, cover.src));
    });
    fieldCover.appendChild(new Option("自定义路径…", CUSTOM_COVER));
    if (coverValue) fieldCover.value = coverValue;
    toggleCustomCover();
  }

  function toggleCustomCover() {
    $("customCoverField").hidden = fieldCover.value !== CUSTOM_COVER;
  }

  function fillTextForm() {
    var museum = data.museum;
    fieldName.value = museum.name || "";
    fieldCurator.value = museum.curator || "";
    fieldIntro.value = museum.intro || "";
    fieldMotto.value = museum.motto || "";
    fieldAbout.value = (museum.about || []).join("\n");
  }

  function resetExhibitForm() {
    editingIndex = null;
    exhibitForm.reset();
    toggleCustomCover();
    exhibitFormTitle.textContent = "新增展品";
    exhibitSubmit.textContent = "收入展厅";
    exhibitCancel.hidden = true;
  }

  function startEdit(index) {
    var item = data.exhibits[index];
    if (!item) return;
    editingIndex = index;
    fieldCategory.value = item.category;
    fieldTitle.value = item.title || "";
    fieldMeta.value = item.meta || "";
    fieldNote.value = item.note || "";

    var known = data.covers.some(function (cover) {
      return cover.src === item.cover;
    });
    fieldCover.value = known ? item.cover : CUSTOM_COVER;
    fieldCoverCustom.value = known ? "" : item.cover || "";
    toggleCustomCover();

    exhibitFormTitle.textContent = "编辑展品 " + item.title;
    exhibitSubmit.textContent = "保存修改";
    exhibitCancel.hidden = false;
    curatorPanel.scrollIntoView({ block: "start" });
    fieldTitle.focus();
  }

  function cancelEdit() {
    resetExhibitForm();
  }

  function removeExhibit(index) {
    var item = data.exhibits[index];
    if (!item) return;
    if (!window.confirm("确定把《" + item.title + "》移出展厅吗？")) return;
    data.exhibits.splice(index, 1);
    if (editingIndex === index) resetExhibitForm();
    persist();
    renderAll();
    say("已移出展厅。");
  }

  function saveExhibit(event) {
    event.preventDefault();
    var cover = fieldCover.value;
    if (cover === CUSTOM_COVER) {
      cover = safeCoverSrc(fieldCoverCustom.value);
      if (!cover) {
        fieldCoverCustom.focus();
        return;
      }
      var exists = data.covers.some(function (item) {
        return item.src === cover;
      });
      if (!exists) {
        data.covers.push({
          src: cover,
          label: cover.split("/").pop() || cover
        });
      }
    }

    var item = {
      category: fieldCategory.value,
      title: fieldTitle.value.trim(),
      meta: fieldMeta.value.trim(),
      cover: cover,
      note: fieldNote.value.trim()
    };

    var wasEditing = editingIndex !== null;
    if (wasEditing) {
      data.exhibits[editingIndex] = item;
    } else {
      data.exhibits.push(item);
    }

    if (activeCategory !== "all" && activeCategory !== item.category) {
      activeCategory = item.category;
      syncHash();
    }

    var saved = persist();
    resetExhibitForm();
    fillSelects();
    renderAll();
    say(
      (wasEditing ? "已保存修改" : "已收入展厅") +
        (saved ? "，改动保存在本浏览器。" : "，但本浏览器无法保存，请尽快导出 data.js。")
    );
  }

  function saveText(event) {
    event.preventDefault();
    var museum = data.museum;
    museum.name = fieldName.value.trim();
    museum.curator = fieldCurator.value.trim();
    museum.intro = fieldIntro.value.trim();
    museum.motto = fieldMotto.value.trim();
    museum.about = fieldAbout.value
      .split("\n")
      .map(function (line) {
        return line.trim();
      })
      .filter(Boolean);

    var saved = persist();
    renderAll();
    say(saved ? "文案已更新。" : "文案已更新，但本浏览器无法保存，请尽快导出 data.js。");
  }

  function exportData() {
    var text = "window.MUSEUM_DATA = " + JSON.stringify(data, null, 2) + ";\n";
    var blob = new Blob([text], { type: "text/javascript;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = el("a");
    link.href = url;
    link.download = "data.js";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 0);
    say("已导出 data.js，请用它覆盖仓库里的 js/data.js。");
  }

  function clearSamples() {
    var before = data.exhibits.length;
    data.exhibits = data.exhibits.filter(function (item) {
      return !item.sample;
    });
    if (data.exhibits.length === before) {
      say("展厅里没有示例展品。");
      return;
    }
    persist();
    resetExhibitForm();
    renderAll();
    say("示例展品已清空。");
  }

  function resetData() {
    if (!window.confirm("恢复默认会丢弃本浏览器中的全部改动，确定吗？")) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      /* 忽略 */
    }
    data = clone(defaults);
    resetExhibitForm();
    fillSelects();
    fillTextForm();
    renderAll();
    say("已恢复为 js/data.js 中的内容。");
  }

  /* ---------- 启动 ---------- */

  document.getElementById("footerYear").textContent = new Date().getFullYear();

  var initialHash = location.hash.slice(1);
  if (findCategory(initialHash)) activeCategory = initialHash;

  exhibitForm.addEventListener("submit", saveExhibit);
  exhibitCancel.addEventListener("click", cancelEdit);
  fieldCover.addEventListener("change", toggleCustomCover);
  textForm.addEventListener("submit", saveText);
  $("exportData").addEventListener("click", exportData);
  $("clearSamples").addEventListener("click", clearSamples);
  $("resetData").addEventListener("click", resetData);
  curateToggle.addEventListener("click", function () {
    var on = curatorPanel.hidden;
    setCurating(on);
    if (on) curatorPanel.scrollIntoView({ block: "start" });
  });

  renderAll();
})();
