const $ = (id) => document.getElementById(id);

const STARTERS = [
  { id: "reddit", name: "Reddit", emoji: "💬", url: "https://www.reddit.com/search/?q=%s", multi: true },
  { id: "yt", name: "YouTube", emoji: "▶️", url: "https://www.youtube.com/results?search_query=%s", multi: true },
  { id: "wiki", name: "Wikipedia", emoji: "📖", url: "https://en.wikipedia.org/w/index.php?search=%s", multi: true },
  { id: "gh", name: "GitHub", emoji: "💻", url: "https://github.com/search?q=%s", multi: false },
  { id: "maps", name: "Google Maps", emoji: "📍", url: "https://www.google.com/maps/search/%s", multi: false },
  { id: "amz", name: "Amazon", emoji: "📦", url: "https://www.amazon.com/s?k=%s", multi: false },
  { id: "scholar", name: "Scholar", emoji: "🎓", url: "https://scholar.google.com/scholar?q=%s", multi: false }
];

let toastTimer = null;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1600);
}

async function getEngines() {
  const data = await chrome.storage.local.get(["smEngines", "smInitialized"]);
  if (!data.smInitialized) {
    const seed = STARTERS.map((e) => ({ ...e }));
    await chrome.storage.local.set({ smEngines: seed, smInitialized: true });
    return seed;
  }
  return Array.isArray(data.smEngines) ? data.smEngines : [];
}

async function saveEngines(list) {
  await chrome.storage.local.set({ smEngines: list, smInitialized: true });
}

function runEngineSearch(eng) {
  const q = $("qInp").value.trim();
  if (!q) {
    toast("Type a query first");
    $("qInp").focus();
    return;
  }
  if (!/^https?:\/\//i.test(eng.url)) {
    toast("Invalid engine URL");
    return;
  }
  chrome.tabs.create({ url: eng.url.replace("%s", encodeURIComponent(q)) });
}

async function render() {
  const list = await getEngines();
  const box = $("engPills");
  const mgr = $("manageList");
  box.textContent = "";
  mgr.textContent = "";

  const multiEngines = list.filter((e) => e.multi);
  const multiFallback = multiEngines.length ? multiEngines : list.slice(0, 3);
  $("multiBtn").textContent = `⚡ Multi-Search (${multiFallback.length})`;

  if (!list.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.style.padding = "8px";
    empty.textContent = "No engines configured. Add one below or click Restore Defaults.";
    box.appendChild(empty);
    return;
  }

  list.forEach((e, idx) => {
    // 1. Quick-launch chip
    const wrap = document.createElement("div");
    wrap.className = "chip" + (e.multi ? " is-multi" : "");

    const go = document.createElement("button");
    go.className = "chip-go";
    go.textContent = `${e.emoji || "🔎"} ${e.name}`;
    go.title = `Search with ${e.name}`;
    go.addEventListener("click", () => runEngineSearch(e));

    const rm = document.createElement("button");
    rm.className = "chip-rm";
    rm.textContent = "×";
    rm.title = `Remove ${e.name}`;
    rm.addEventListener("click", async () => {
      await saveEngines(list.filter((x) => x.id !== e.id));
      toast(`Removed ${e.name}`);
      render();
    });

    wrap.append(go, rm);
    box.appendChild(wrap);

    // 2. Order & Multi-Search manager row
    const mRow = document.createElement("div");
    mRow.className = "list-item eng-mgr-item";

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = Boolean(e.multi);
    cb.title = "Include in Multi-Search";
    cb.addEventListener("change", async () => {
      list[idx].multi = cb.checked;
      await saveEngines(list);
      render();
    });

    const lbl = document.createElement("span");
    lbl.className = "truncate";
    lbl.style.flex = "1";
    lbl.textContent = `${e.emoji || "🔎"} ${e.name}`;

    const up = document.createElement("button");
    up.className = "btn btn-ghost btn-sm";
    up.textContent = "↑";
    up.disabled = idx === 0;
    up.title = "Move up";
    up.addEventListener("click", async () => {
      if (idx === 0) return;
      [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
      await saveEngines(list);
      render();
    });

    const dn = document.createElement("button");
    dn.className = "btn btn-ghost btn-sm";
    dn.textContent = "↓";
    dn.disabled = idx === list.length - 1;
    dn.title = "Move down";
    dn.addEventListener("click", async () => {
      if (idx >= list.length - 1) return;
      [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
      await saveEngines(list);
      render();
    });

    mRow.append(cb, lbl, up, dn);
    mgr.appendChild(mRow);
  });
}

$("qInp").addEventListener("keydown", async (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  const list = await getEngines();
  if (!list.length) {
    toast("Add a search engine or restore defaults");
    return;
  }
  runEngineSearch(list[0]);
});

$("clearSearchBtn").addEventListener("click", () => {
  $("qInp").value = "";
  $("qInp").focus();
});

$("toggleManageBtn").addEventListener("click", () => {
  const mgr = $("manageList");
  const open = mgr.style.display === "none";
  mgr.style.display = open ? "flex" : "none";
  $("toggleManageBtn").textContent = open ? "Done" : "Manage";
});

$("restoreDefaultsBtn").addEventListener("click", async () => {
  await saveEngines(STARTERS.map((e) => ({ ...e })));
  toast("Restored 7 default engines!");
  render();
});

$("siteSearchBtn").addEventListener("click", async () => {
  const q = $("qInp").value.trim();
  if (!q) {
    toast("Type a query first");
    return;
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url || !/^https?:\/\//i.test(tab.url)) {
    toast("Open a web tab (http/https) first");
    return;
  }
  try {
    const host = new URL(tab.url).hostname;
    chrome.tabs.create({
      url: `https://www.google.com/search?q=site:${encodeURIComponent(host)}+${encodeURIComponent(q)}`
    });
  } catch {
    toast("Open a web tab first");
  }
});

$("multiBtn").addEventListener("click", async () => {
  const q = $("qInp").value.trim();
  if (!q) {
    toast("Type a query first");
    return;
  }
  const list = await getEngines();
  const selected = list.filter((e) => e.multi);
  const targets = selected.length ? selected : list.slice(0, 3);
  if (!targets.length) {
    toast("No engines configured");
    return;
  }
  targets.forEach((e) => {
    if (/^https?:\/\//i.test(e.url)) {
      chrome.tabs.create({ url: e.url.replace("%s", encodeURIComponent(q)), active: false });
    }
  });
  toast(`Opened ${targets.length} engine(s)!`);
});

$("addBtn").addEventListener("click", async () => {
  const name = $("nInp").value.trim();
  const url = $("uInp").value.trim();
  if (!name || !/^https?:\/\//i.test(url) || !url.includes("%s")) {
    toast("URL must start with http(s) and contain %s");
    return;
  }
  const list = await getEngines();
  list.push({ id: "c_" + Date.now(), name, emoji: "🔎", url, multi: false });
  await saveEngines(list);
  $("nInp").value = "";
  $("uInp").value = "";
  toast(`Added ${name} to Right-Click menu!`);
  render();
});

render();
