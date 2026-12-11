// SeekMenu — Dynamic Multi-Engine Context Menu Hub
const STARTERS = [
  { id: "reddit", name: "Reddit", emoji: "💬", url: "https://www.reddit.com/search/?q=%s", multi: true },
  { id: "yt", name: "YouTube", emoji: "▶️", url: "https://www.youtube.com/results?search_query=%s", multi: true },
  { id: "wiki", name: "Wikipedia", emoji: "📖", url: "https://en.wikipedia.org/w/index.php?search=%s", multi: true },
  { id: "gh", name: "GitHub", emoji: "💻", url: "https://github.com/search?q=%s", multi: false },
  { id: "maps", name: "Google Maps", emoji: "📍", url: "https://www.google.com/maps/search/%s", multi: false },
  { id: "amz", name: "Amazon", emoji: "📦", url: "https://www.amazon.com/s?k=%s", multi: false },
  { id: "scholar", name: "Scholar", emoji: "🎓", url: "https://scholar.google.com/scholar?q=%s", multi: false }
];

let menuQueue = Promise.resolve();

async function rebuildMenusImpl() {
  await new Promise((resolve) => chrome.contextMenus.removeAll(resolve));
  const data = await chrome.storage.local.get(["smEngines", "smInitialized"]);
  let list = Array.isArray(data.smEngines) ? data.smEngines : null;

  if (!data.smInitialized) {
    list = STARTERS.map((e) => ({ ...e }));
    await chrome.storage.local.set({ smEngines: list, smInitialized: true });
  } else if (!list) {
    list = [];
  }

  chrome.contextMenus.create({
    id: "sm_root",
    title: "Search \"%s\" with SeekMenu",
    contexts: ["selection"]
  });

  list.forEach((e) => {
    chrome.contextMenus.create({
      id: `sm_${e.id}`,
      parentId: "sm_root",
      title: `${e.emoji || "🔎"} ${e.name}`,
      contexts: ["selection"]
    });
  });

  chrome.contextMenus.create({
    id: "sm_site",
    parentId: "sm_root",
    title: "🎯 Search This Website Only",
    contexts: ["selection"]
  });
}

function enqueueRebuild() {
  menuQueue = menuQueue.then(rebuildMenusImpl).catch(() => {});
  return menuQueue;
}

chrome.runtime.onInstalled.addListener(enqueueRebuild);
chrome.runtime.onStartup.addListener(enqueueRebuild);
chrome.storage.onChanged.addListener((changes) => {
  if (changes.smEngines) enqueueRebuild();
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.selectionText) return;
  const q = encodeURIComponent(info.selectionText.trim());

  if (info.menuItemId === "sm_site") {
    if (!tab?.url || !/^https?:\/\//i.test(tab.url)) return;
    try {
      const host = new URL(tab.url).hostname;
      if (!host) return;
      chrome.tabs.create({
        url: `https://www.google.com/search?q=site:${encodeURIComponent(host)}+${q}`,
        index: (tab.index || 0) + 1
      });
    } catch {}
    return;
  }

  if (!info.menuItemId.startsWith("sm_")) return;
  const id = info.menuItemId.slice(3);
  const { smEngines = [] } = await chrome.storage.local.get("smEngines");
  const eng = smEngines.find((e) => e.id === id);
  if (eng && /^https?:\/\//i.test(eng.url)) {
    chrome.tabs.create({
      url: eng.url.replace("%s", q),
      index: (tab?.index || 0) + 1
    });
  }
});
