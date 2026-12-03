/* MatrimonyHub - data lives in JavaScript arrays, saved to localStorage (no database). */
"use strict";

/* ---------- Helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } },
  save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } }
};
const money = n => "₹" + Number(n || 0).toLocaleString("en-IN");
const now = () => new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2400); };
const age = dob => Math.floor((Date.now() - new Date(dob)) / 31557600000);
const initials = n => n.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
const slug = s => String(s).toLowerCase().replace(/\s+/g, "-");

/* ---------- Reference lists ---------- */
const RELIGIONS = ["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Other"];
const EDUCATION = ["High school", "Diploma", "B.Com", "B.Sc", "B.Tech", "B.E.", "MBBS", "MBA", "M.Sc", "M.Tech", "MD", "PhD"];
const CITIES = ["Chennai", "Bangalore", "Mumbai", "Hyderabad", "Delhi", "Kolkata", "Pune", "Coimbatore"];
const STATUSES = ["Active", "Matched", "Married", "On hold"];

/* ---------- Seed data ---------- */
const mk = (id, name, gender, dob, religion, caste, tongue, education, occupation, income, location, pref, status = "Active") => ({
  id, name, gender, dob, marital: "Never married", religion, caste, tongue, familyType: id % 2 ? "Nuclear" : "Joint", familyValues: "Moderate",
  fatherOcc: "Business", motherOcc: "Homemaker", siblings: id % 3, education, occupation, income, location, status, registered: "2026-" + String(6 + id % 5).padStart(2, "0") + "-1" + (id % 9),
  pref: { ageMin: 24, ageMax: 34, religion: "Any", caste: "Any", education: "Any", location: "Any", ...pref }
});
const seed = {
  clients: [
    mk(1, "Priya Sharma", "Female", "2000-04-12", "Hindu", "Brahmin", "Hindi", "MBA", "Marketing Manager", 1200000, "Mumbai", { ageMin: 26, ageMax: 34, religion: "Hindu", caste: "Brahmin" }, "Matched"),
    mk(2, "Ananya Iyer", "Female", "2001-09-03", "Hindu", "Iyer", "Tamil", "B.E.", "Software Engineer", 1500000, "Chennai", { ageMin: 25, ageMax: 32, religion: "Hindu", location: "Chennai" }),
    mk(3, "Fatima Khan", "Female", "1999-01-21", "Muslim", "Sunni", "Urdu", "M.Sc", "Teacher", 650000, "Hyderabad", { ageMin: 27, ageMax: 35, religion: "Muslim" }),
    mk(4, "Meera Nair", "Female", "1998-06-30", "Hindu", "Nair", "Malayalam", "MBBS", "Doctor", 1800000, "Bangalore", { ageMin: 28, ageMax: 36, religion: "Hindu", education: "MD" }),
    mk(5, "Sneha Reddy", "Female", "2002-11-17", "Hindu", "Reddy", "Telugu", "B.Tech", "Data Analyst", 900000, "Hyderabad", { ageMin: 24, ageMax: 31, religion: "Hindu", location: "Hyderabad" }),
    mk(6, "Rajesh Kumar", "Male", "1996-02-09", "Hindu", "Brahmin", "Hindi", "B.Tech", "Software Engineer", 1700000, "Bangalore", { ageMin: 24, ageMax: 30, religion: "Hindu", caste: "Brahmin" }, "Matched"),
    mk(7, "Karthik Subramanian", "Male", "1997-07-25", "Hindu", "Iyer", "Tamil", "M.Tech", "Design Engineer", 1400000, "Chennai", { ageMin: 24, ageMax: 30, religion: "Hindu", caste: "Iyer" }),
    mk(8, "Arjun Menon", "Male", "1995-12-05", "Hindu", "Nair", "Malayalam", "MD", "Doctor", 2200000, "Bangalore", { ageMin: 26, ageMax: 32, religion: "Hindu", education: "MBBS" }),
    mk(9, "Imran Sheikh", "Male", "1996-08-14", "Muslim", "Sunni", "Urdu", "MBA", "Business Analyst", 1300000, "Hyderabad", { ageMin: 24, ageMax: 31, religion: "Muslim" }),
    mk(10, "Vikram Reddy", "Male", "1997-03-28", "Hindu", "Reddy", "Telugu", "B.Tech", "Product Manager", 2000000, "Hyderabad", { ageMin: 23, ageMax: 30, religion: "Hindu", location: "Hyderabad" })
  ],
  matches: [{ id: 1, a: 6, b: 1, score: 78, status: "Accepted", date: "2026-11-10" }],
  inquiries: [
    { id: 1, clientId: 2, subject: "Profile visibility", message: "Can my profile be shown only to verified families?", status: "Open", time: "12 Nov 2026" },
    { id: 2, clientId: 9, subject: "Fee structure", message: "Please share the premium plan details.", status: "Replied", time: "14 Nov 2026" }
  ],
  messages: [
    { id: 1, clientId: 2, from: "client", text: "Hello, I have a question about profile privacy.", time: "12 Nov 2026" },
    { id: 2, clientId: 2, from: "bureau", text: "Hi Ananya, yes. We can limit your profile to verified families.", time: "12 Nov 2026" }
  ],
  stories: [
    { id: 1, couple: "Deepa & Suresh", date: "2026-02-14", story: "Matched through the bureau in October, met with both families, and married four months later in Madurai." },
    { id: 2, couple: "Nisha & Farhan", date: "2026-08-22", story: "Shared values and the same city made the first meeting easy. They married in a small ceremony in Hyderabad." }
  ],
  users: [{ name: "Staff", email: "staff@matrimonyhub.com", pass: "staff123" }]
};
const db = {};
Object.keys(seed).forEach(k => db[k] = store.load("mh_" + k, seed[k]));
const persist = k => store.save("mh_" + k, db[k]);
const nextId = l => l.reduce((m, x) => Math.max(m, x.id), 0) + 1;
const byId = id => db.clients.find(c => c.id == id);

/* ---------- UI builders ---------- */
const badge = s => `<span class="badge b-${slug(s)}">${esc(s)}</span>`;
const who = c => `<span class="who"><span class="avatar">${esc(initials(c.name))}</span><button class="link" data-act="profile" data-id="${c.id}">${esc(c.name)}</button></span>`;
function table(cols, rows, actions) {
  if (!rows.length) return `<p class="empty">Nothing to show yet.</p>`;
  return `<table><thead><tr>${cols.map(c => `<th>${c[0]}</th>`).join("")}${actions ? "<th>Actions</th>" : ""}</tr></thead><tbody>${rows.map(r =>
    `<tr>${cols.map(c => `<td>${c[2] ? c[2](r) : esc(r[c[1]])}</td>`).join("")}${actions ? `<td><div class="row-actions">${actions(r)}</div></td>` : ""}</tr>`).join("")}</tbody></table>`;
}
const bar = (l, v, max) => `<div class="bar-row"><span>${esc(l)}</span><div class="bar"><i style="width:${max ? v / max * 100 : 0}%"></i></div><b>${v}</b></div>`;
const countBy = (list, fn) => { const o = {}; list.forEach(x => { const k = fn(x); o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
const bars = (list, fn) => { const e = countBy(list, fn); return e.map(([k, v]) => bar(k, v, e[0][1])).join("") || `<p class="empty">No data.</p>`; };

function openForm(title, fields, onSave) {
  $("#dlgTitle").textContent = title;
  $("#dlgFields").innerHTML = fields.map(f => `<label for="f_${f.k}">${f.label}</label>` + (f.options
    ? `<select id="f_${f.k}">${f.options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}">${esc(l)}</option>`; }).join("")}</select>`
    : f.area ? `<textarea id="f_${f.k}" rows="4" required></textarea>` : `<input id="f_${f.k}" type="${f.type || "text"}" required>`)).join("");
  $("#dlg").showModal();
  $("#dlgCancel").onclick = () => $("#dlg").close();
  $("#dlgForm").onsubmit = () => { const d = {}; fields.forEach(f => d[f.k] = $("#f_" + f.k).value.trim()); onSave(d); };
}

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const active = db.matches.filter(m => ["Interested", "Accepted"].includes(m.status)).length;
  const cards = [["Total clients", db.clients.length], ["Active matches", active], ["Open inquiries", db.inquiries.filter(i => i.status === "Open").length], ["Success stories", db.stories.length]];
  $("#stats").innerHTML = cards.map(c => `<div class="card stat"><b>${c[1]}</b><span>${c[0]}</span></div>`).join("");
  $("#recentClients").innerHTML = table([["Client", "", who], ["City", "location"], ["Status", "", r => badge(r.status)]], [...db.clients].reverse().slice(0, 5));
  $("#recentMatches").innerHTML = table([["Pair", "", m => `${esc(byId(m.a)?.name)} & ${esc(byId(m.b)?.name)}`], ["Score", "", m => m.score + "%"], ["Status", "", m => badge(m.status)]], [...db.matches].reverse().slice(0, 5));
}

/* ---------- Client directory + profile ---------- */
function fillFilters() {
  const opt = (label, list) => `<option value="">${label}</option>` + list.map(x => `<option>${x}</option>`).join("");
  $("#cGender").innerHTML = opt("All genders", ["Female", "Male"]); $("#cReligion").innerHTML = opt("All religions", RELIGIONS); $("#cStatus").innerHTML = opt("All statuses", STATUSES);
}
function renderClients() {
  const q = $("#cSearch").value.toLowerCase(), g = $("#cGender").value, r = $("#cReligion").value, s = $("#cStatus").value;
  const rows = db.clients.filter(c => (!g || c.gender === g) && (!r || c.religion === r) && (!s || c.status === s) && [c.name, c.occupation, c.location].join(" ").toLowerCase().includes(q));
  $("#clientTable").innerHTML = table([["Client", "", who], ["Age", "", c => age(c.dob)], ["Religion / caste", "", c => `${esc(c.religion)}, ${esc(c.caste)}`], ["Education", "education"], ["Occupation", "occupation"], ["City", "location"], ["Status", "", c => badge(c.status)]],
    rows, c => `<button class="btn sm ghost" data-act="profile" data-id="${c.id}">View</button><button class="btn sm danger" data-act="del-client" data-id="${c.id}">Delete</button>`);
}
function showProfile(id) {
  const c = byId(id), p = c.pref, kv = (l, v) => `<div><small>${l}</small>${esc(v)}</div>`;
  $("#profileBody").innerHTML = `<div class="profile-top"><span class="avatar lg">${esc(initials(c.name))}</span><div><h3>${esc(c.name)}</h3><div class="muted">${age(c.dob)} years, ${esc(c.gender)}, ${esc(c.location)}</div></div></div>
    <label for="pStatus">Client status</label><select id="pStatus">${STATUSES.map(s => `<option ${s === c.status ? "selected" : ""}>${s}</option>`).join("")}</select>
    <div class="sec">Personal</div><div class="kv">${kv("Marital status", c.marital)}${kv("Religion", c.religion)}${kv("Caste", c.caste)}${kv("Mother tongue", c.tongue)}${kv("Date of birth", c.dob)}</div>
    <div class="sec">Family</div><div class="kv">${kv("Family type", c.familyType)}${kv("Family values", c.familyValues)}${kv("Father", c.fatherOcc)}${kv("Mother", c.motherOcc)}${kv("Siblings", c.siblings)}</div>
    <div class="sec">Education and career</div><div class="kv">${kv("Education", c.education)}${kv("Occupation", c.occupation)}${kv("Annual income", money(c.income))}${kv("Working location", c.location)}</div>
    <div class="sec">Partner preferences</div><div class="kv">${kv("Age range", p.ageMin + " to " + p.ageMax)}${kv("Religion", p.religion)}${kv("Caste", p.caste)}${kv("Education", p.education)}${kv("Location", p.location)}</div>
    <button class="btn" id="profileMatch">Find matches</button>`;
  $("#pStatus").onchange = e => { c.status = e.target.value; persist("clients"); renderAll(); toast("Status updated"); };
  $("#profileMatch").onclick = () => { $("#profileDlg").close(); location.hash = "#matches"; $("#matchClient").value = c.id; suggest(); };
  $("#profileDlg").showModal();
}

/* ---------- Multi-step registration ---------- */
const sel = (list, any) => (any ? ["Any", ...list] : list);
const STEPS = [
  { title: "Personal", fields: [["name", "Full name", "text"], ["gender", "Gender", ["Female", "Male"]], ["dob", "Date of birth", "date"], ["marital", "Marital status", ["Never married", "Divorced", "Widowed"]], ["religion", "Religion", RELIGIONS], ["caste", "Caste", "text"], ["tongue", "Mother tongue", "text"]] },
  { title: "Family", fields: [["familyType", "Family type", ["Nuclear", "Joint"]], ["familyValues", "Family values", ["Traditional", "Moderate", "Liberal"]], ["fatherOcc", "Father's occupation", "text"], ["motherOcc", "Mother's occupation", "text"], ["siblings", "Number of siblings", "number"]] },
  { title: "Education and career", fields: [["education", "Education level", EDUCATION], ["occupation", "Occupation", "text"], ["income", "Annual income (₹)", "number"], ["location", "Working location", CITIES]] },
  { title: "Partner preferences", fields: [["ageMin", "Minimum age", "number"], ["ageMax", "Maximum age", "number"], ["prefReligion", "Religion", sel(RELIGIONS, 1)], ["prefCaste", "Caste", "text"], ["prefEducation", "Education", sel(EDUCATION, 1)], ["prefLocation", "Location", sel(CITIES, 1)]] }
];
let step = 0, draft = {};
function renderStep() {
  $("#stepBar").innerHTML = STEPS.map((s, i) => `<li class="${i < step ? "done" : ""} ${i === step ? "now" : ""}">${i + 1}. ${s.title}</li>`).join("");
  $("#stepFields").innerHTML = STEPS[step].fields.map(([k, l, t]) => `<div><label for="r_${k}">${l}</label>` + (Array.isArray(t)
    ? `<select id="r_${k}">${t.map(o => `<option ${draft[k] === o ? "selected" : ""}>${o}</option>`).join("")}</select>`
    : `<input id="r_${k}" type="${t}" value="${esc(draft[k] ?? (k === "prefCaste" ? "Any" : ""))}" required ${t === "number" ? 'min="0"' : ""}>`) + "</div>").join("");
  $("#prevStep").style.visibility = step ? "visible" : "hidden";
  $("#nextStep").textContent = step === STEPS.length - 1 ? "Register client" : "Next";
}
function saveStep() { STEPS[step].fields.forEach(([k]) => draft[k] = $("#r_" + k).value.trim()); }
function submitStep(e) {
  e.preventDefault();
  const form = $("#regForm"); if (!form.reportValidity()) return;
  saveStep();
  if (step === 0 && age(draft.dob) < 18) return toast("Client must be at least 18 years old");
  if (step < STEPS.length - 1) { step++; return renderStep(); }
  if (+draft.ageMin > +draft.ageMax) return toast("Minimum age cannot be above maximum age");
  const d = draft;
  db.clients.push({ id: nextId(db.clients), name: d.name, gender: d.gender, dob: d.dob, marital: d.marital, religion: d.religion, caste: d.caste, tongue: d.tongue,
    familyType: d.familyType, familyValues: d.familyValues, fatherOcc: d.fatherOcc, motherOcc: d.motherOcc, siblings: +d.siblings, education: d.education, occupation: d.occupation,
    income: +d.income, location: d.location, status: "Active", registered: new Date().toISOString().slice(0, 10),
    pref: { ageMin: +d.ageMin, ageMax: +d.ageMax, religion: d.prefReligion, caste: d.prefCaste || "Any", education: d.prefEducation, location: d.prefLocation } });
  persist("clients"); toast(`${d.name} registered. Welcome email sent (simulated)`);
  draft = {}; step = 0; renderStep(); renderAll(); location.hash = "#clients";
}

/* ---------- Matchmaking engine ---------- */
/* One-way fit: how well candidate matches what `seeker` asked for (0-100). */
function fit(seeker, cand) {
  const p = seeker.pref, any = v => !v || v === "Any";
  const a = age(cand.dob), parts = [
    [30, a >= p.ageMin && a <= p.ageMax, "age"], [25, any(p.religion) || p.religion === cand.religion, "religion"],
    [15, any(p.caste) || p.caste.toLowerCase() === cand.caste.toLowerCase(), "caste"],
    [15, any(p.education) || p.education === cand.education, "education"], [15, any(p.location) || p.location === cand.location, "location"]];
  return { score: parts.reduce((t, x) => t + (x[1] ? x[0] : 0), 0), hits: parts.filter(x => x[1]).map(x => x[2]) };
}
/* Mutual compatibility = average of both directions. */
function compat(a, b) { const x = fit(a, b), y = fit(b, a); return { score: Math.round((x.score + y.score) / 2), hits: x.hits.filter(h => y.hits.includes(h)) }; }
function suggest() {
  const c = byId($("#matchClient").value); if (!c) return;
  const list = db.clients.filter(x => x.gender !== c.gender && x.status !== "Married").map(x => ({ x, ...compat(c, x) })).sort((a, b) => b.score - a.score).slice(0, 5);
  $("#suggestions").innerHTML = list.map(m => `<div class="match-card"><div class="ring" style="--p:${m.score}"><span>${m.score}%</span></div>
    <div>${who(m.x)}<div class="muted small">${age(m.x.dob)} yrs, ${esc(m.x.occupation)}, ${esc(m.x.location)}<br>Both sides agree on: ${m.hits.length ? m.hits.join(", ") : "nothing yet"}</div></div>
    <button class="btn sm" data-act="interest" data-a="${c.id}" data-b="${m.x.id}" data-score="${m.score}">Send interest</button></div>`).join("") || `<p class="empty">No suitable profiles yet.</p>`;
}
function renderMatches() {
  const cur = $("#matchClient").value;
  $("#matchClient").innerHTML = db.clients.map(c => `<option value="${c.id}">${esc(c.name)} (${c.gender}, ${age(c.dob)})</option>`).join(""); if (cur) $("#matchClient").value = cur;
  const acts = m => m.status === "Interested" ? `<button class="btn sm" data-act="m-accept" data-id="${m.id}">Accept</button><button class="btn sm danger" data-act="m-decline" data-id="${m.id}">Decline</button>`
    : m.status === "Accepted" ? `<button class="btn sm" data-act="m-married" data-id="${m.id}">Mark married</button>` : "";
  $("#matchTable").innerHTML = table([["Pair", "", m => `${esc(byId(m.a)?.name)} & ${esc(byId(m.b)?.name)}`], ["Score", "", m => m.score + "%"], ["Date", "date"], ["Status", "", m => badge(m.status)]], db.matches, acts);
}
function sendInterest(a, b, score) {
  if (db.matches.some(m => [m.a, m.b].includes(a) && [m.a, m.b].includes(b) && m.status !== "Declined")) return toast("An active match already exists for this pair");
  db.matches.push({ id: nextId(db.matches), a, b, score, status: "Interested", date: new Date().toISOString().slice(0, 10) });
  db.inquiries.push({ id: nextId(db.inquiries), clientId: a, subject: "Interest expressed", message: `${byId(a).name} showed interest in ${byId(b).name} (${score}% compatible).`, status: "Open", time: now() });
  persist("matches"); persist("inquiries"); renderAll(); toast("Interest sent. Email notification to both families (simulated)");
}
function setMatch(id, status) {
  const m = db.matches.find(x => x.id == id); m.status = status;
  if (status === "Accepted") [m.a, m.b].forEach(i => byId(i).status = "Matched");
  persist("matches"); persist("clients"); renderAll(); toast("Match " + status.toLowerCase());
}
function markMarried(id) {
  const m = db.matches.find(x => x.id == id), couple = `${byId(m.a).name} & ${byId(m.b).name}`;
  openForm("Success story: " + couple, [{ k: "date", label: "Wedding date", type: "date" }, { k: "story", label: "Their story", area: true }], d => {
    db.stories.push({ id: nextId(db.stories), couple, date: d.date, story: d.story }); m.status = "Married"; [m.a, m.b].forEach(i => byId(i).status = "Married");
    ["stories", "matches", "clients"].forEach(persist); renderAll(); toast("Congratulations! Story added");
  });
}

/* ---------- Inquiries ---------- */
function renderInquiries() {
  $("#inquiryTable").innerHTML = table([["Client", "", r => byId(r.clientId) ? who(byId(r.clientId)) : "Deleted client"], ["Subject", "subject"], ["Message", "", r => esc(r.message.length > 60 ? r.message.slice(0, 60) + "…" : r.message)], ["Received", "time"], ["Status", "", r => badge(r.status)]],
    db.inquiries, r => `<button class="btn sm ghost" data-act="inq-next" data-id="${r.id}">${r.status === "Open" ? "Mark replied" : r.status === "Replied" ? "Close" : "Reopen"}</button>`);
}
function inquiryForm() {
  openForm("New inquiry", [{ k: "clientId", label: "Client", options: db.clients.map(c => [c.id, c.name]) }, { k: "subject", label: "Subject" }, { k: "message", label: "Message", area: true }],
    d => { db.inquiries.push({ id: nextId(db.inquiries), ...d, clientId: +d.clientId, status: "Open", time: now() }); persist("inquiries"); renderAll(); toast("Inquiry logged"); });
}

/* ---------- Messages ---------- */
let chatId = null;
function renderChat() {
  if (!byId(chatId)) chatId = db.clients[0]?.id;
  $("#chatList").innerHTML = db.clients.map(c => `<button class="${c.id == chatId ? "on" : ""}" data-act="chat" data-id="${c.id}"><span class="avatar">${esc(initials(c.name))}</span>${esc(c.name)}</button>`).join("");
  const c = byId(chatId); if (!c) { $("#chatBody").innerHTML = `<p class="empty">No clients yet.</p>`; return; }
  $("#chatHead").textContent = c.name;
  const msgs = db.messages.filter(m => m.clientId == chatId);
  $("#chatBody").innerHTML = msgs.map(m => `<div class="msg-b ${m.from === "bureau" ? "me" : ""}">${esc(m.text)}<small>${esc(m.time)}</small></div>`).join("") || `<p class="empty">No messages yet. Say hello below.</p>`;
  $("#chatBody").scrollTop = 1e6;
}
function sendChat(from, text) {
  if (!text) return; db.messages.push({ id: nextId(db.messages), clientId: chatId, from, text, time: now() }); persist("messages"); renderChat();
}

/* ---------- Success stories + reports ---------- */
function renderStories() {
  $("#storyGrid").innerHTML = db.stories.map(s => `<div class="card story"><h3>${esc(s.couple)}</h3><div class="muted small"><i class="fa-solid fa-ring"></i> Married ${esc(s.date)}</div><p>${esc(s.story)}</p></div>`).join("") || `<p class="empty">No stories yet.</p>`;
}
function renderReports() {
  const c = db.clients, married = c.filter(x => x.status === "Married").length;
  const cards = [["Clients", c.length], ["Matches made", db.matches.length], ["Success rate", db.matches.length ? Math.round(db.stories.length / (db.matches.length + db.stories.length) * 100) + "%" : "0%"], ["Avg. client age", c.length ? Math.round(c.reduce((t, x) => t + age(x.dob), 0) / c.length) : 0]];
  $("#reportStats").innerHTML = cards.map(x => `<div class="card stat"><b>${x[1]}</b><span>${x[0]}</span></div>`).join("");
  $("#repReligion").innerHTML = bars(c, x => x.religion); $("#repStatus").innerHTML = bars(c, x => x.status);
  $("#repEdu").innerHTML = bars(c, x => x.education); $("#repAge").innerHTML = bars(c, x => { const a = age(x.dob); return a < 25 ? "Under 25" : a < 30 ? "25 to 29" : a < 35 ? "30 to 34" : "35 and over"; });
}
function exportCSV() {
  const head = ["Name", "Gender", "Age", "Religion", "Caste", "Education", "Occupation", "Income", "Location", "Status"];
  const csv = [head, ...db.clients.map(x => [x.name, x.gender, age(x.dob), x.religion, x.caste, x.education, x.occupation, x.income, x.location, x.status])].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "clients-report.csv"; a.click(); URL.revokeObjectURL(a.href); toast("CSV downloaded");
}

/* ---------- Navigation, auth, events ---------- */
function showPage() {
  const id = (location.hash || "#dashboard").slice(1), page = $("#" + id)?.classList.contains("page") ? id : "dashboard";
  $$(".page").forEach(p => p.classList.toggle("show", p.id === page));
  $$(".nav-links a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + page));
  $("#pageTitle").textContent = $(`.nav-links a[href="#${page}"]`).textContent.trim(); $("#sidebar").classList.remove("open"); window.scrollTo(0, 0);
}
function renderAll() { renderDashboard(); renderClients(); renderMatches(); renderInquiries(); renderChat(); renderStories(); renderReports(); }

let registering = false;
function setAuthMode(r) { registering = r; $("#nameRow").classList.toggle("hidden", !r); $("#authTitle").textContent = r ? "Create staff account" : "Staff sign in"; $("#authBtn").textContent = r ? "Create account" : "Sign in";
  $("#authSwitchText").textContent = r ? "Already registered?" : "New staff member?"; $("#authSwitch").textContent = r ? "Sign in" : "Create an account"; $("#authMsg").textContent = ""; }
function submitAuth() {
  const email = $("#authEmail").value.trim().toLowerCase(), pass = $("#authPass").value, name = $("#authName").value.trim(), msg = $("#authMsg");
  if (!/^\S+@\S+\.\S+$/.test(email)) return msg.textContent = "Enter a valid email address.";
  if (pass.length < 6) return msg.textContent = "Password must be at least 6 characters.";
  if (registering) {
    if (!name) return msg.textContent = "Enter your name.";
    if (db.users.some(u => u.email === email)) return msg.textContent = "This email is already registered. Sign in instead.";
    db.users.push({ name, email, pass }); persist("users"); login({ name });
  } else { const u = db.users.find(x => x.email === email && x.pass === pass); u ? login(u) : msg.textContent = "Email or password is incorrect."; }
}
function login(u) { try { sessionStorage.setItem("mh_user", JSON.stringify({ name: u.name })); } catch { /* ignore */ } $("#userName").textContent = u.name; $("#auth").classList.add("hidden"); $("#authPass").value = ""; }

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return; const d = b.dataset, id = +d.id;
  switch (d.act) {
    case "profile": $("#dlg").open && $("#dlg").close(); showProfile(id); break;
    case "del-client": if (confirm("Delete this client and their matches?")) { db.clients = db.clients.filter(c => c.id !== id); db.matches = db.matches.filter(m => m.a !== id && m.b !== id); db.inquiries = db.inquiries.filter(i => i.clientId !== id); db.messages = db.messages.filter(m => m.clientId !== id); ["clients", "matches", "inquiries", "messages"].forEach(persist); renderAll(); toast("Client deleted"); } break;
    case "interest": sendInterest(+d.a, +d.b, +d.score); break;
    case "m-accept": setMatch(id, "Accepted"); break; case "m-decline": setMatch(id, "Declined"); break; case "m-married": markMarried(id); break;
    case "inq-next": { const i = db.inquiries.find(x => x.id === id); i.status = { Open: "Replied", Replied: "Closed", Closed: "Open" }[i.status]; persist("inquiries"); renderAll(); break; }
    case "chat": chatId = id; renderChat(); break;
  }
});
["cSearch", "cGender", "cReligion", "cStatus"].forEach(i => $("#" + i).addEventListener("input", renderClients));
$("#regForm").onsubmit = submitStep; $("#prevStep").onclick = () => { saveStep(); step--; renderStep(); };
$("#findMatches").onclick = suggest; $("#addInquiry").onclick = inquiryForm;
$("#chatSend").onclick = () => { sendChat("bureau", $("#chatInput").value.trim()); $("#chatInput").value = ""; toast("Email notification sent (simulated)"); };
$("#chatInput").onkeydown = e => { if (e.key === "Enter") $("#chatSend").click(); };
$("#chatSim").onclick = () => sendChat("client", ["Thank you, we will discuss it at home.", "Could we meet this weekend?", "Please share more details about the profile."][Math.floor(Math.random() * 3)]);
$("#csvBtn").onclick = exportCSV; $("#printBtn").onclick = () => window.print(); $("#profileClose").onclick = () => $("#profileDlg").close();
$("#menuBtn").onclick = () => $("#sidebar").classList.toggle("open");
$("#authBtn").onclick = submitAuth; $("#authPass").onkeydown = e => { if (e.key === "Enter") submitAuth(); };
$("#authSwitch").onclick = e => { e.preventDefault(); setAuthMode(!registering); };
$("#logoutBtn").onclick = () => { try { sessionStorage.removeItem("mh_user"); } catch { /* ignore */ } $("#auth").classList.remove("hidden"); };
$("#themeBtn").onclick = () => { const dark = document.documentElement.dataset.theme !== "dark"; document.documentElement.dataset.theme = dark ? "dark" : ""; store.save("mh_theme", dark ? "dark" : "light"); $("#themeBtn i").className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon"; };
window.addEventListener("hashchange", showPage);

/* ---------- Start ---------- */
if (store.load("mh_theme", "light") === "dark") { document.documentElement.dataset.theme = "dark"; $("#themeBtn i").className = "fa-solid fa-sun"; }
try { const u = JSON.parse(sessionStorage.getItem("mh_user")); if (u) login(u); } catch { /* not signed in */ }
fillFilters(); renderStep(); renderAll(); showPage(); suggest();
