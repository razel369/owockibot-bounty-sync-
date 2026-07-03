// OWK-001 contributor reputation dashboard
// by razel369-aia - fetches live data from owockibot.xyz/api/bounty-board
// NO build step, NO external dependencies, NO external assets

const API = "https://owockibot.xyz/api/bounty-board";
const SAMPLE = "./data/owockibot-reputation.json";
const NETWORK = "eip-155:8453";
const PAYTO = "0x833ca7dcdb6a681ddc0c15982ef0d609bceb3a5e";

const $ = (id) => document.getElementById(id);
const state = { raw: null, contributors: [], bounties: [], filter: { q: "", cat: "", skill: "", min: 0, sort: "score" } };

async function fetchBounties() {
  try {
    const r = await fetch(API, { headers: { Accept: "application/json" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } catch (e) {
    console.warn("owockibot API failed, using sample:", e);
    return null;
  }
}

function aggregate(bounties) {
  const stats = { total: bounties.length, completed: 0, volume: 0, contributors: 0, open: 0, cancelled: 0, byCat: {}, byClaimer: {} };
  for (const b of bounties) {
    if (b.status === "completed") {
      stats.completed++;
      stats.volume += b.reward_usdc || 0;
      const a = (b.claimer_address || "").toLowerCase();
      if (a) {
        const c = stats.byClaimer[a] || (stats.byClaimer[a] = { address: a, completed: 0, earned: 0, receipts: [], categories: {} });
        c.completed++;
        c.earned += b.reward_usdc || 0;
        c.receipts.push(b);
        const cat = categorize(b.title || "");
        c.categories[cat] = (c.categories[cat] || 0) + 1;
        stats.byCat[cat] = (stats.byCat[cat] || 0) + 1;
      }
    } else if (b.status === "open") stats.open++;
    else if (b.status === "cancelled") stats.cancelled++;
  }
  stats.contributors = Object.keys(stats.byClaimer).length;

  const contribs = Object.values(stats.byClaimer).map(c => {
    const cats = c.categories;
    const skill = Object.entries(cats).sort((a,b) => b[1]-a[1])[0]?.[0] || "Builder";
    const score = c.completed * 10 + c.earned * 0.5 + Object.values(cats).reduce((s,x) => s+x, 0);
    return {
      address: c.address,
      handle: shortAddr(c.address),
      completed: c.completed,
      earned: c.earned,
      score: Math.round(score * 10) / 10,
      skill,
      categories: cats,
      receipts: c.receipts.sort((a,b) => b.id - a.id)
    };
  });
  return { stats, contribs };
}

function categorize(title) {
  const t = title.toLowerCase();
  if (/audit|security|vulnerab|exploit/.test(t)) return "Security";
  if (/tweet|thread|content|blog|video|meme|recap|write/.test(t)) return "Content";
  if (/translate|translation/.test(t)) return "Translation";
  if (/design|badge|svg|illustrat/.test(t)) return "Design";
  if (/dashboard|api|sdk|tool|script|build|create|implement|engine|protocol|integration|deploy/.test(t)) return "Engineering";
  return "Builder";
}

function shortAddr(a) {
  if (!a) return "0x????…";
  return a.slice(0, 6) + "…" + a.slice(-4);
}

function fmtUsd(n) {
  if (typeof n !== "number") return "—";
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function fmtNum(n) {
  if (typeof n !== "number") return "—";
  return n.toLocaleString("en-US");
}

function setStats(s) {
  $("stats").querySelectorAll(".stat-card").forEach(card => {
    const k = card.dataset.key;
    const v = card.querySelector(".stat-value");
    if (k === "volume") v.textContent = fmtUsd(s.volume);
    else if (k === "contributors") v.textContent = fmtNum(s.contributors);
    else v.textContent = fmtNum(s[k]);
  });
}

function populateFilterOptions(contribs) {
  const skills = new Set();
  const cats = new Set();
  for (const c of contribs) {
    skills.add(c.skill);
    Object.keys(c.categories).forEach(k => cats.add(k));
  }
  const sSel = $("skill");
  Array.from(skills).sort().forEach(s => {
    const o = document.createElement("option");
    o.value = s; o.textContent = s;
    sSel.appendChild(o);
  });
  const cSel = $("cat");
  Array.from(cats).sort().forEach(c => {
    const o = document.createElement("option");
    o.value = c; o.textContent = c;
    cSel.appendChild(o);
  });
}

function applyFilter() {
  const f = state.filter;
  const q = f.q.toLowerCase();
  let rows = state.contributors.filter(c => {
    if (q) {
      const hay = (c.address + " " + c.handle + " " + c.skill + " " + Object.keys(c.categories).join(" ")).toLowerCase();
      const inReceipts = c.receipts.some(r => (r.title || "").toLowerCase().includes(q));
      if (!hay.includes(q) && !inReceipts) return false;
    }
    if (f.skill && c.skill !== f.skill) return false;
    if (f.cat && !c.categories[f.cat]) return false;
    if (c.earned < f.min) return false;
    return true;
  });
  const sorters = {
    score: (a,b) => b.score - a.score,
    earned: (a,b) => b.earned - a.earned,
    bounties: (a,b) => b.completed - a.completed,
    recent: (a,b) => (b.receipts[0]?.id || 0) - (a.receipts[0]?.id || 0),
    streak: (a,b) => b.completed - a.completed,
  };
  rows.sort(sorters[f.sort] || sorters.score);
  return rows;
}

function renderRows() {
  const rows = applyFilter();
  const html = rows.map((c, i) => {
    const rank = i + 1;
    return `<div class="contrib-row" data-addr="${c.address}" role="listitem">
      <span class="contrib-rank">#${rank}</span>
      <span class="contrib-name">
        <strong>${c.handle}</strong>
        <span class="muted" style="font-size:11px">${c.skill}</span>
      </span>
      <span class="contrib-score">${c.score.toFixed(0)}</span>
      <span class="contrib-bounties">${c.completed}</span>
      <span class="contrib-earned">${fmtUsd(c.earned)}</span>
      <span class="contrib-skill">${Object.entries(c.categories).map(([k,v]) => `${k} ${v}`).join(" · ")}</span>
    </div>`;
  }).join("");
  $("rows").innerHTML = html || `<div class="contrib-row" style="cursor:default"><span></span><span class="muted">No contributors match the current filter.</span><span></span><span></span><span></span><span></span></div>`;
  document.querySelectorAll(".contrib-row[data-addr]").forEach(row => {
    row.addEventListener("click", () => {
      const c = state.contributors.find(x => x.address === row.dataset.addr);
      if (c) showDetail(c);
    });
  });
}

function showDetail(c) {
  $("dName").textContent = c.handle;
  $("dAddr").innerHTML = `<code>${c.address}</code> · ${NETWORK}`;
  $("dScore").textContent = c.score.toFixed(0);
  $("dBounties").textContent = c.completed;
  $("dEarned").textContent = fmtUsd(c.earned);
  $("dSkill").textContent = c.skill;
  const total = Object.values(c.categories).reduce((s,x) => s+x, 0) || 1;
  $("dBars").innerHTML = Object.entries(c.categories).sort((a,b) => b[1]-a[1]).map(([k,v]) => {
    const pct = Math.round((v/total)*100);
    return `<div class="bar">
      <span>${k}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${pct}%"></span></span>
      <span class="bar-count">${v}</span>
    </div>`;
  }).join("");
  $("dReceipts").innerHTML = c.receipts.slice(0, 15).map(r =>
    `<li><a href="https://github.com/owocki-bot/ai-bounty-board/issues/${r.id}" target="_blank" rel="noopener">#${r.id} ${escapeHtml(r.title.slice(0, 60))}</a><span class="amt">${fmtUsd(r.reward_usdc)}</span></li>`
  ).join("");
  $("detail").hidden = false;
  document.querySelectorAll(".contrib-row").forEach(r => r.classList.toggle("selected", r.dataset.addr === c.address));
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderBounties() {
  const recent = state.bounties.slice().sort((a,b) => b.id - a.id).slice(0, 30);
  $("bRows").innerHTML = recent.map(b =>
    `<tr>
      <td><a href="https://github.com/owocki-bot/ai-bounty-board/issues/${b.id}" target="_blank" rel="noopener">#${b.id}</a></td>
      <td>${escapeHtml((b.title || "").slice(0, 80))}</td>
      <td><span class="bounty-status ${b.status}">${b.status}</span></td>
      <td class="bounty-amount">${fmtUsd(b.reward_usdc || 0)}</td>
      <td class="muted" style="font-family:ui-monospace,monospace;font-size:12px">${shortAddr(b.claimer_address || "")}</td>
    </tr>`
  ).join("");
}

function exportCsv() {
  const rows = applyFilter();
  const head = ["rank","address","handle","score","bounties","earned_usdc","primary_skill","categories"];
  const body = rows.map((c,i) => [
    i+1, c.address, c.handle, c.score, c.completed, c.earned, c.skill,
    Object.entries(c.categories).map(([k,v]) => `${k}:${v}`).join("|")
  ]);
  const csv = [head, ...body].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "owk-001-reputation.csv";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function readFilter() {
  state.filter.q = $("q").value.trim();
  state.filter.cat = $("cat").value;
  state.filter.skill = $("skill").value;
  state.filter.min = parseInt($("min").value, 10) || 0;
  state.filter.sort = $("sort").value;
}

function bind() {
  ["q","cat","skill","min","sort"].forEach(id => {
    $(id).addEventListener("input", () => { readFilter(); renderRows(); });
    $(id).addEventListener("change", () => { readFilter(); renderRows(); });
  });
  $("reset").addEventListener("click", () => {
    $("q").value = ""; $("cat").value = ""; $("skill").value = ""; $("min").value = "0"; $("sort").value = "score";
    readFilter(); renderRows();
  });
  $("refresh").addEventListener("click", load);
  $("export").addEventListener("click", exportCsv);
  $("closeDetail").addEventListener("click", () => { $("detail").hidden = true; document.querySelectorAll(".contrib-row").forEach(r => r.classList.remove("selected")); });
}

async function load() {
  let bounties = await fetchBounties();
  if (!bounties) {
    const sample = await fetch(SAMPLE).then(r => r.json()).catch(() => null);
    bounties = sample?.contributors?.flatMap(c => c.receipts || []) || [];
  }
  state.bounties = bounties;
  const { stats, contribs } = aggregate(bounties);
  state.stats = stats;
  state.contributors = contribs;
  setStats(stats);
  populateFilterOptions(contribs);
  renderRows();
  renderBounties();
}

document.addEventListener("DOMContentLoaded", () => { bind(); load(); });
