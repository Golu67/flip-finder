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

/* Search links */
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

const link = (text, href) => el("a", { textContent: text, href, target: "_blank", rel: "noopener noreferrer" });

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

// One row: what it is on the left, its links on the right.
function row(name, detail, anchors, extra) {
  return el("li", {},
    el("div", { className: "what" }, el("h4", { textContent: name }), el("p", { textContent: detail })),
    el("div", { className: "links" }, ...anchors),
    ...(extra ? [extra] : []));
}

function group(title, rows) {
  return el("section", { className: "group" }, el("h3", { textContent: title }), el("ul", {}, ...rows));
}

function itemRow(i, code, s) {
  const cap = Math.min(s.budget, maxPay(i));
  const u = links(i.q, code, cap, s);
  const tips = el("details", {},
    el("summary", { textContent: "Buying tips" }),
    el("p", {}, el("b", { textContent: "Look for: " }), i.look),
    el("p", {}, el("b", { textContent: "Avoid: " }), i.avoid),
    el("button", { type: "button", textContent: "Work out my profit", onclick: () => startDeal(i.q, i.resale[0]) }));
  return row(i.q, `Pay up to ${usd(cap)}. Resells for about ${usd(i.resale[0])} to ${usd(i.resale[1])}.`,
    [link("Facebook", u.facebook), link("Craigslist", u.craigslist), link("eBay sold prices", u.ebay)], tips);
}

// Craigslist can list a whole category without search words.
function craigslistAll(code, maxPrice, s) {
  const u = new URL(links("", code, maxPrice, s).craigslist);
  u.searchParams.delete("query");
  if (!maxPrice) u.searchParams.delete("max_price");
  return u.href;
}

// Best flips first: the biggest gap between the most you pay and the low resale estimate.
// Items that would need a rare bargain to fit the budget go last.
function rankPicks(s) {
  const keys = s.category === "all" ? Object.keys(CATEGORIES) : [s.category];
  return keys.flatMap(k => CATEGORIES[k].items.map(i => ({ ...i, code: CATEGORIES[k].code, cap: Math.min(s.budget, maxPay(i)) })))
    .filter(i => i.buy <= s.budget)
    .sort((a, b) => (b.cap >= b.buy * 1.2) - (a.cap >= a.buy * 1.2) || (b.resale[0] - b.cap) - (a.resale[0] - a.cap));
}

function showPick(picks, n, s) {
  const i = picks[n];
  if (!i) {
    $("resultsTitle").textContent = `Nothing here fits ${usd(s.budget)}`;
    $("pick").replaceChildren(el("p", { textContent: "Raise your budget or choose another category." }));
    return;
  }
  const u = links(i.q, i.code, i.cap, s);
  const figure = (label, value) => el("div", {}, el("dt", { textContent: label }), el("dd", { textContent: value }));
  $("resultsTitle").textContent = (n ? "Another good flip: " : "Your best flip: ") + i.q;
  $("pick").replaceChildren(
    el("dl", {},
      figure("Pay up to", usd(i.cap)),
      figure("Sells for about", `${usd(i.resale[0])} to ${usd(i.resale[1])}`),
      figure("You could make", `${usd(i.resale[0] - i.cap)} or more`)),
    el("p", {}, el("b", { textContent: "Buy it if: " }), i.look),
    el("p", {}, el("b", { textContent: "Skip it if: " }), i.avoid),
    el("div", { className: "links" },
      link("Find one on Facebook", u.facebook), link("Find one on Craigslist", u.craigslist), link("eBay sold prices", u.ebay)),
    el("div", { className: "links" },
      ...(picks.length > 1 ? [el("button", { type: "button", id: "next", textContent: "Show me another item", onclick() {
        showPick(picks, (n + 1) % picks.length, s);
        $("next").focus();
      } })] : []),
      el("button", { type: "button", textContent: "Work out my profit", onclick: () => startDeal(i.q, i.resale[0]) })));
}

function search() {
  const s = settings();
  const groups = [];

  if (s.keyword) {
    const u = links(s.keyword, "sss", s.budget, s);
    groups.push(group("Your item", [row(s.keyword, `Everything up to ${usd(s.budget)}.`,
      [link("Facebook", u.facebook), link("Craigslist", u.craigslist), link("eBay sold prices", u.ebay)])]));
  }

  const keys = s.category === "all" ? Object.keys(CATEGORIES) : [s.category];
  for (const key of keys) {
    const c = CATEGORIES[key];
    const fits = c.items.filter(i => i.buy <= s.budget)
      .sort((a, b) => (b.resale[0] - Math.min(s.budget, maxPay(b))) - (a.resale[0] - Math.min(s.budget, maxPay(a))));
    groups.push(group(c.name, [
      row(`All ${c.name.toLowerCase()}`, `Everything up to ${usd(s.budget)}.`,
        [link("Facebook", links(c.browse, c.code, s.budget, s).facebook), link("Craigslist", craigslistAll(c.code, s.budget, s))]),
      ...fits.map(i => itemRow(i, c.code, s))]));
  }
  groups.push(group("Free stuff", [row("Free items", "Costs nothing but the drive.", [link("Craigslist", craigslistAll("zip", 0, s))])]));

  $("results").replaceChildren(...groups);
  $("resultsSection").hidden = false;
  const count = $("results").querySelectorAll("a").length;
  $("allTitle").textContent = `See all ${count} links`;
  $("allLinks").open = Boolean(s.keyword);
  showPick(rankPicks(s), 0, s);
  $("resultsNote").textContent = "Links show what is for sale now, at your price, newest first. Profit is a rough estimate before gas and repairs. " + (s.fb
    ? `Facebook opens near ${s.place}. Set the distance there, since links cannot carry it.`
    : "Facebook uses the location and distance saved in your account, so set those there first.");
  store("flip.settings", { budget: $("budget").value, category: s.category, site: s.site, custom: $("area").value === "other", zip: s.zip, distance: s.distance, recent: s.recent });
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
$("search").addEventListener("submit", e => { e.preventDefault(); search(); $("resultsTitle").scrollIntoView({ block: "start" }); });
$("deal").addEventListener("input", showVerdict);
$("deal").addEventListener("submit", e => {
  e.preventDefault();
  saved.unshift(dealFromForm());
  const kept = store("flip.saved", saved);
  showSaved();
  $("saveNote").textContent = kept ? "Saved below." : "Saved for now. This browser blocks storage, so it will disappear when you close the page.";
});

showVerdict();
showSaved();
