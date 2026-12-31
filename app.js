const $ = id => document.getElementById(id);
const usd = n => (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

let showAll = false;

/* Search links */
// Every item, tagged with its category's name and Craigslist code.
const itemsIn = key => (key === "all" ? Object.values(CATEGORIES) : [CATEGORIES[key]])
  .flatMap(c => c.items.map(i => ({ ...i, code: c.code, group: c.name })));

function links(query, code, maxPrice, s) {
  const fb = new URLSearchParams({ query, maxPrice, sortBy: "creation_time_descend" });
  if (s.recent) fb.set("daysSinceListed", s.recent);
  const cl = new URLSearchParams({ query, max_price: maxPrice, postal: s.zip, search_distance: s.distance, sort: "date" });
  if (s.recent) cl.set("postedToday", "1");
  const ebay = new URLSearchParams({ _nkw: query, LH_Sold: "1", LH_Complete: "1" });
  return {
    facebook: `https://www.facebook.com/marketplace/${s.fb ? s.fb + "/" : ""}search?${fb}`,
    craigslist: `https://${s.site}.craigslist.org/search/${code}?${cl}`,
    ebay: `https://www.ebay.com/sch/i.html?${ebay}`
  };
}

function linkRow(urls, onCheck) {
  const a = (text, href, cls = "") => el("a", { textContent: text, href, target: "_blank", rel: "noopener noreferrer", className: cls });
  return el("div", { className: "links" },
    a("Facebook Marketplace", urls.facebook, "main"),
    a("Craigslist", urls.craigslist, "main"),
    a("Sold prices on eBay", urls.ebay),
    el("button", { type: "button", textContent: "Check a deal", onclick: onCheck }));
}

// Most to pay: leaves 40% of the low resale estimate for costs and profit.
const maxPay = item => Math.floor(item.resale[0] * 0.6);

function settings() {
  const custom = $("area").value === "other";
  const area = custom ? ["your area", $("subdomain").value.trim(), "", ""] : AREAS[$("area").value];
  return {
    budget: Math.floor(Number($("budget").value)), category: $("category").value,
    place: area[0], site: area[1], fb: area[3],
    zip: $("zip").value, distance: $("distance").value, recent: $("recent").value,
    keyword: $("keyword").value.trim()
  };
}

function search() {
  const s = settings();
  const all = s.category === "all";
  const catName = all ? "All categories" : CATEGORIES[s.category].name;
  const items = itemsIn(s.category);
  const list = $("results");
  list.replaceChildren();

  if (s.keyword) {
    list.append(el("li", {},
      el("div", { className: "tag" }, "Pay up to", el("b", { textContent: usd(s.budget) }), "your budget"),
      el("div", {},
        el("h3", { textContent: s.keyword }),
        el("p", { className: "tips", textContent: "Look at eBay sold prices first, then open a search." }),
        linkRow(links(s.keyword, "sss", s.budget, s), () => startDeal(s.keyword, "")))));
  }

  const fits = items
    .filter(i => i.buy <= s.budget)
    .map(i => ({ ...i, cap: Math.min(s.budget, maxPay(i)) }))
    .sort((a, b) => (b.resale[0] - b.cap) - (a.resale[0] - a.cap));

  const shown = showAll ? fits : fits.slice(0, 10);
  for (const i of shown) {
    list.append(el("li", {},
      el("div", { className: "tag" }, "Pay up to", el("b", { textContent: usd(i.cap) })),
      el("div", {},
        el("h3", { textContent: i.q }),
        el("p", { className: "figures", textContent: `${all ? i.group + ". " : ""}Resells for about ${usd(i.resale[0])} to ${usd(i.resale[1])}` }),
        el("p", { className: "tips" }, el("b", { textContent: "Look for: " }), i.look),
        el("p", { className: "tips" }, el("b", { textContent: "Avoid: " }), i.avoid),
        linkRow(links(i.q, i.code, i.cap, s), () => startDeal(i.q, i.resale[0])))));
  }

  const n = fits.length;
  $("more").hidden = shown.length === n;
  $("more").textContent = `Show all ${n} ideas`;
  showBrowse(s);
  $("resultsTitle").textContent = n
    ? `${catName}: ${n} ${n === 1 ? "idea" : "ideas"} for ${usd(s.budget)} or less`
    : `${catName}: no ideas for ${usd(s.budget)} or less`;
  const cheapest = Math.min(...items.map(i => i.buy));
  const fbNote = s.fb
    ? `Facebook opens near ${s.place}. Set the distance there, since links cannot carry it.`
    : "Facebook uses the location and distance saved in your account, so set those there first.";
  $("resultsNote").textContent = (n ? "" : `Ideas in this category start around ${usd(cheapest)}. Raise the budget or pick another category. `) + fbNote;
  store("flip.settings", { budget: $("budget").value, category: s.category, site: s.site, custom: $("area").value === "other", zip: s.zip, distance: s.distance, recent: s.recent });
}

// Broad links: everything in a category under budget, plus free items.
function showBrowse(s) {
  const a = (text, href) => el("a", { textContent: text, href, target: "_blank", rel: "noopener noreferrer" });
  const keys = s.category === "all" ? Object.keys(CATEGORIES) : [s.category];
  const rows = keys.map(k => {
    const c = CATEGORIES[k];
    const fb = links(c.browse, c.code, s.budget, s).facebook;
    const cl = new URL(links("", c.code, s.budget, s).craigslist);
    cl.searchParams.delete("query");
    return [c.name, fb, cl.href];
  });
  const free = new URL(links("", "zip", 0, s).craigslist);
  free.searchParams.delete("query");
  free.searchParams.delete("max_price");
  $("browse").replaceChildren(...rows.map(([name, fb, cl]) =>
    el("li", {}, el("span", { textContent: `${name} under ${usd(s.budget)}` }), a("Facebook", fb), a("Craigslist", cl))),
    el("li", {}, el("span", { textContent: "Free items" }), a("Craigslist", free.href)));
}

/* Deal checker */
function startDeal(name, resale) {
  $("dName").value = name;
  $("dSell").value = resale;
  $("dAsk").value = "";
  $("dUrl").value = "";
  showVerdict();
  $("checker").scrollIntoView();
  $("dAsk").focus({ preventScroll: true });
}

function profit(d) { return d.sell * (1 - d.fee / 100) - d.costs - d.ask; }

function dealFromForm() {
  const n = id => Number($(id).value);
  return { name: $("dName").value.trim(), url: $("dUrl").value.trim(), ask: n("dAsk"), sell: n("dSell"), costs: n("dCosts"), fee: n("dFee"), goal: n("dGoal") };
}

function showVerdict() {
  const box = $("verdict");
  if ($("dAsk").value === "" || $("dSell").value === "") {
    box.replaceChildren(el("p", { textContent: "Enter the asking price and what you could sell it for." }));
    return;
  }
  const d = dealFromForm();
  const p = profit(d);
  const offer = Math.floor(p + d.ask - d.goal);
  let text;
  if (p >= d.goal) text = "Good deal. It meets your profit goal at the asking price.";
  else if (offer > 0) text = `Too expensive as listed. Offer ${usd(offer)} or less to reach your goal.`;
  else text = "Skip it. No price gets you to your profit goal.";
  box.replaceChildren(
    el("p", { textContent: p < 0 ? "You would lose" : "You would make" }),
    el("strong", { className: p >= d.goal ? "good" : "bad", textContent: usd(Math.abs(p)) }),
    el("p", { textContent: text }));
  const bid = Math.min(d.ask, offer);
  if (d.name && bid > 0) {
    const message = bid < d.ask
      ? `Hi, is the ${d.name} still available? Would you take ${usd(bid)}? I can pay cash and pick it up.`
      : `Hi, is the ${d.name} still available? I can pay cash and pick it up.`;
    const copy = el("button", { type: "button", textContent: "Copy message", onclick: async () => {
      try { await navigator.clipboard.writeText(message); copy.textContent = "Copied"; }
      catch { copy.textContent = "Select the text above to copy it"; }
    }});
    box.append(el("p", { className: "message", textContent: message }), copy);
  }
}

/* Saved deals */
let saved = load("flip.saved", []);
if (!Array.isArray(saved)) saved = [];

function showSaved() {
  $("saved").hidden = !saved.length;
  $("savedEmpty").hidden = saved.length > 0;
  $("saved").tBodies[0].replaceChildren(...saved.map((d, i) => {
    const p = profit(d);
    const name = /^https?:\/\//i.test(d.url)
      ? el("a", { href: d.url, target: "_blank", rel: "noopener noreferrer", textContent: d.name })
      : d.name;
    const remove = el("button", { type: "button", textContent: "Remove", onclick() {
      saved.splice(i, 1); store("flip.saved", saved); showSaved();
    }});
    remove.setAttribute("aria-label", `Remove ${d.name}`);
    return el("tr", {}, el("td", {}, name), el("td", {}, usd(d.ask)), el("td", {}, usd(d.sell)),
      el("td", { className: p >= d.goal ? "good" : "bad" }, usd(p)), el("td", {}, remove));
  }));
}

/* Setup */
$("category").append(new Option("All categories", "all"));
for (const [key, c] of Object.entries(CATEGORIES)) $("category").append(new Option(c.name, key));
AREAS.forEach((a, i) => $("area").append(new Option(a[0], i)));
$("area").append(new Option("Somewhere else", "other"));

function areaChanged(keepZip) {
  const custom = $("area").value === "other";
  $("customArea").hidden = !custom;
  $("subdomain").required = custom;
  if (!keepZip) $("zip").value = custom ? "" : AREAS[$("area").value][2];
}

const past = load("flip.settings", null);
if (past) {
  $("budget").value = past.budget;
  if (past.category === "all" || CATEGORIES[past.category]) $("category").value = past.category;
  const index = AREAS.findIndex(a => a[1] === past.site);
  if (past.custom) { $("area").value = "other"; $("subdomain").value = past.site; }
  else if (index >= 0) $("area").value = index;
  $("zip").value = past.zip; $("distance").value = past.distance; $("recent").value = past.recent;
}
areaChanged(Boolean(past));

$("area").addEventListener("change", () => areaChanged(false));
$("search").addEventListener("submit", e => { e.preventDefault(); showAll = false; search(); $("resultsTitle").scrollIntoView({ block: "start" }); });
$("more").addEventListener("click", () => {
  showAll = true;
  search();
  $("results").querySelectorAll("li")[10]?.querySelector("a").focus();
});
$("deal").addEventListener("input", showVerdict);
$("deal").addEventListener("submit", e => {
  e.preventDefault();
  saved.unshift(dealFromForm());
  const kept = store("flip.saved", saved);
  showSaved();
  $("saveNote").textContent = kept ? "Saved below." : "Saved for now. This browser blocks storage, so it will disappear when you close the page.";
});

if ($("search").checkValidity()) search();
showVerdict();
showSaved();
