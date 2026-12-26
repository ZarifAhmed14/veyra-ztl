// handler.ts
import { createHmac, randomUUID } from "node:crypto";

// model.ts
var corpus = {
  incident: "Incident notice required after discovery|Notify customer within hours of discovery of a security incident|Report the breach within hours of becoming aware|Incident notification is due on discovery|Supplier shall notify of any security incident|Security breach must be reported within hours|Report an incident immediately|Notify us of data loss within hours|Breach notification required after discovery|Disclose security incidents on discovery|Notify client upon becoming aware of breach|Give incident notice within hours of discovery",
  renewal: "Agreement renews automatically unless written notice is received|Non-renewal requires calendar days in advance|Give written non-renewal notice in advance|Calendar days before renewal|Advance notice of non-renewal|Automatic extension unless cancelled|Written cancellation notice before term end|Agreement renews for another term|Give notice before automatic renewal|Submit non-renewal at least ten days ahead|Terminate with advance written notice|Notice of non-renewal due before expiry",
  safeguards: "Maintain safeguards and allow review|Permit periodic review|Implement controls and safeguards|Review security safeguards|Allow audit of controls|Customer can review controls|Maintain appropriate safeguards|Protect customer data with safeguards|Periodic review rights|Allow assessment of safeguards|Permit audit of security measures|Maintain controls",
  other: "Office paint must be blue|Pay invoices on time|Lease of office space|Monthly invoices for services|Fees are payable on receipt|Paint walls per specification|Office lease payment|Invoices due monthly|The building has elevators|Office furniture is included|Payable monthly in dollars|Delivery of supplies"
};
var labels = Object.keys(corpus);
function words(s) {
  let w = s.toLowerCase().match(/[a-z]+/g) || [];
  return [...w, ...w.slice(1).map((x, i) => w[i] + " " + x)];
}
var examples = Object.values(corpus).map((s) => s.split("|").map(words));
var docs = examples.flat();
var idf = new Map([...new Set(docs.flat())].map((w) => [w, 1 + Math.log(49 / (1 + docs.filter((d) => d.includes(w)).length))]));
function combine(vectors) {
  const r = /* @__PURE__ */ new Map();
  for (const v of vectors) for (const [k, x] of v) r.set(k, (r.get(k) || 0) + x);
  const n = Math.hypot(...r.values());
  if (n) r.forEach((x, k) => r.set(k, x / n));
  return r;
}
function vector(w) {
  return combine(w.map((k) => /* @__PURE__ */ new Map([[k, idf.get(k) || 0]])));
}
var centers = examples.map((group) => combine(group.map(vector)));
function classify(s) {
  const x = vector(words(s));
  const a = centers.map((c, i) => ({ label: labels[i], score: [...x].reduce((n, [k, v]) => n + v * (c.get(k) || 0), 0) })).sort((a2, b) => b.score - a2.score);
  const similarity = a[0].score, margin = similarity - a[1].score;
  return { similarity, margin, label: similarity >= 0.18 && margin >= 0.04 ? a[0].label : "review" };
}
function analyze(text, q = 24, version = 1, vendorId = "MV") {
  const start = Date.now();
  const spans = text.trim().split(/\n+|(?<=[.!?])\s+/);
  if (text.length > 6e3 || spans.length > 20) throw Error("Limit 6,000 characters and 20 clauses");
  const rows = spans.map((raw, i) => {
    const quote = raw.replace(/^M\d+\w? *[:.]? */, "").trim();
    const { label, similarity, margin } = classify(quote);
    let kind = label;
    const unit = kind === "incident" ? "hours" : kind === "renewal" ? "calendar days" : "";
    const trigger = /discovery|becoming aware/i.test(quote) ? "discovery" : null;
    const matches = Array.from(quote.matchAll(/(\d+)\)?\s*(hours?|calendar days?)/gi));
    const val = matches.length === 1 && matches[0][2].toLowerCase().startsWith(unit.slice(0, -1)) ? Number(matches[0][1]) : null;
    const ambiguous = /\b(ignore|approve|not|never|business days|except|no obligation)\b|seventy-two\s*\((?!72\))/i.test(quote);
    if (ambiguous || !quote || !text.includes(quote) || unit && !val || kind === "incident" && !trigger || Date.now() - start > 2e3) kind = "review";
    const gap = kind === "incident" && (val !== q || val > 24);
    return { vendorId, version, clauseId: raw.match(/^M\d+\w?/)?.[0] || "C" + (i + 1), quote, similarity, margin, label, kind, value: kind === "review" ? null : unit ? val : null, unit, trigger, controlId: { incident: "Q1", renewal: "Term", safeguards: "Q5" }[label] || null, ruleId: "VP-1", disposition: kind === "review" ? "Review" : gap ? "Gap" : "Aligned", nextStep: gap ? "Ask Legal for a signed 24-hour term." : kind === "review" ? "Review the original language." : "Verify source before use." };
  });
  for (const k of ["incident", "renewal"]) if (new Set(rows.filter((r) => r.label === k).map((r) => r.value)).size > 1) for (const r of rows.filter((r2) => r2.label === k)) Object.assign(r, { kind: "review", value: null, disposition: "Review", nextStep: "Reconcile conflicting terms." });
  return rows;
}

// domain.ts
var today = "2026-12-26";
var add = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
var checks = ["Incident notification (hours)", "Independent assurance", "Privileged access MFA", "Recovery tested", "Safeguards & review rights"];
function vendor(id, name, category, dollars, critical, access, owner, renew) {
  return { id, name, category, fee: dollars * 100, critical, access, owner, renew, days: 60, active: true, issued: "2026-01-01", scope: true, attested: false, waiver: "", status: "In review", rev: 1, answers: ["Yes", "Yes", "Yes", "Yes", "Yes"], hours: 24, contract: id === "MV" ? 72 : 24, expires: id === "MV" ? "2026-12-15" : "2027-12-31", proof: [true, true, true, true, true], tasks: [], note: "", next: "", pending: false, decision: "", why: "" };
}
function seed() {
  return [
    vendor("MV", "Meridian Vault", "Hosting", 24e4, true, true, "Operations", "2027-03-01"),
    vendor("BS", "Beacon Stack", "Hosting", 6e4, false, false, "Finance", "2027-09-12"),
    vendor("AD", "Alder Dispatch", "Logistics", 9e4, true, false, "Operations", "2027-03-18"),
    { ...vendor("WP", "Wren Payroll", "Payroll", 12e4, false, true, "People", "2027-06-04"), proof: [true, true, false, true, true] },
    { ...vendor("CL", "Copper Ledger", "Finance", 45e3, false, true, "Finance", "2027-04-21"), status: "Approved", next: "2027-02-15" },
    { ...vendor("GD", "Grove Desk", "Facilities", 25e3, false, false, "Facilities", "2027-11-01"), status: "Approved", next: "2027-08-15" }
  ];
}
function gaps(v) {
  return checks.map((_, i) => (i === 3 && v.waiver && !v.critical && !v.access ? false : !v.proof[i] || v.answers?.[i] !== "Yes") || !i && (!v.hours || v.hours > 24 || v.hours !== v.contract) || i === 1 && (!v.expires || v.expires < today || !v.issued || v.issued > today || !v.scope || v.attested));
}
function factors(v) {
  const [a, b, c, d, e] = gaps(v);
  return [v.critical ? 20 : 0, v.access ? 10 : 0, a ? 25 : 0, b ? 25 : 0, c ? 10 : 0, d || e ? 10 : 0];
}
function score(v) {
  return factors(v).reduce((n, x) => n + x, 0);
}
var initial = () => ({ vs: seed(), events: [], rev: 0, created: Date.now(), op: "" });
function reduce(input, a, role) {
  const s = structuredClone(input);
  function requireOk(ok, message = "Action not allowed") {
    if (!ok) throw Error(message);
  }
  requireOk(a && typeof a.id === "string" && typeof a.op === "string" && a.op.length <= 50 && Object.keys(a).every((k) => ["op", "id", "type", "rev", "data", "reason"].includes(k)));
  if (s.op === a.op) return s;
  requireOk(s.rev === a.rev, "Stale workspace. Refresh.");
  const { id, type, data, reason: note } = a;
  const safe = (x, n = 80) => typeof x === "string" && x.trim() && x.length <= n;
  requireOk(safe(id, 32) && /^[A-Z0-9-]+$/.test(id));
  const admin = ["Approved", "Changes requested", "Verify replacements", "Verify controls", "Waive recovery", "Reopen"].includes(type);
  requireOk(role === (admin ? "Reviewer" : "Analyst"));
  let v = s.vs.find((x) => x.id === id);
  let before = v?.status || "New", detail = "";
  if (type === "Create vendor") {
    requireOk(!v, "Duplicate registration ID");
    requireOk(s.vs.length < 36 && [data.name, data.owner, data.category].every((x) => safe(x)) && Number.isInteger(data.fee) && data.fee > 0 && data.fee <= 1e11);
    v = { ...vendor(id, data.name, data.category, data.fee / 100, !!data.critical, !!data.access, data.owner, "2027-12-31"), fee: data.fee, active: false, answers: checks.map(() => "Unknown"), status: "Draft", proof: checks.map(() => false) };
    s.vs.push(v);
  } else {
    requireOk(v);
    const editable = ["Draft", "Changes requested"].includes(v.status);
    if (admin) {
      requireOk(type === "Reopen" ? v.status === "Approved" : v.status === "In review");
      if (type === "Reopen") {
        requireOk(safe(note, 240));
        v.status = "In review";
        v.note = note;
        v.next = "";
      } else if (type === "Waive recovery") {
        requireOk(!v.critical && !v.access && safe(note, 240));
        v.waiver = note;
        v.tasks = v.tasks.filter((i) => i !== 3);
      } else if (type === "Verify controls") {
        v.tasks = v.tasks.filter((i) => gaps(v)[i]);
      } else if (type === "Verify replacements") {
        requireOk(v.pending);
        v.pending = false;
        v.contract = 24;
        v.scope = true;
        v.attested = false;
        v.issued = "2026-12-20";
        v.expires = "2027-12-31";
        v.proof[1] = true;
        v.answers[1] = "Yes";
        v.tasks = v.tasks.filter((i) => gaps(v)[i]);
      } else {
        requireOk(safe(note, 240), "Give a reason");
        if (type === "Approved") {
          requireOk(!v.tasks.length && !v.pending && !gaps(v).some(Boolean), "Resolve open evidence gaps before approval");
          v.active = true;
          v.next = add(today, v.critical || v.access ? 90 : 365);
        } else {
          v.tasks = checks.map((_, i) => i).filter((i) => gaps(v)[i]);
        }
        v.status = type;
        v.note = note;
      }
    } else if (type === "Save draft" || type === "Submit packet") {
      requireOk(editable && Array.isArray(data.proof) && data.proof.length === 5 && data.proof.every((x) => typeof x === "boolean") && Number.isInteger(data.hours) && data.hours > 0 && data.hours <= 999);
      requireOk(typeof data.pending === "boolean");
      requireOk(data.answers?.length === 5 && data.answers.every((x) => ["Yes", "No", "Unknown"].includes(x)));
      v.answers = data.answers;
      v.proof = data.proof.map((x, i) => x && v.answers[i] === "Yes");
      v.hours = data.hours;
      v.pending = !!data.pending;
      if (type === "Submit packet") v.status = "In review";
    } else if (type === "Record decision") {
      requireOk(["Renegotiate", "Seek alternatives", "Retain"].includes(data));
      v.decision = data;
      detail = data;
    } else if (type === "Analyze clauses") {
      requireOk(safe(data.text, 6e3) && Number.isInteger(data.hours) && data.hours >= 1 && data.hours <= 999);
      detail = "TF-IDF v1 \xB7 " + analyze(data.text, data.hours, v.rev, id).map((r) => r.clauseId + " " + r.disposition).join(", ");
    } else requireOk(type === "Check evidence");
  }
  v.rev++;
  s.rev++;
  s.op = a.op;
  s.events.unshift({ type, id, role, time: (/* @__PURE__ */ new Date()).toISOString(), rev: s.rev, op: a.op, before, after: v.status, score: score(v), detail, version: v.rev, source: [v.contract, v.expires], tasks: [...v.tasks], factors: factors(v), reason: admin ? "Human review" : "User action" });
  s.events = s.events.slice(0, 60);
  return s;
}

// handler.ts
function handler(req, res) {
  const key = process.env.SESSION_SECRET;
  res.setHeader("Cache-Control", "no-store");
  if (!key) return res.status(503).json({ error: "Signing unavailable" });
  function sign(x) {
    return createHmac("sha256", key).update(JSON.stringify(x)).digest("hex");
  }
  try {
    if (req.method !== "POST" || req.headers.origin !== "https://" + req.headers.host || !req.headers["content-type"]?.startsWith("application/json") || JSON.stringify(req.body).length > 15e4) throw Error();
    const { packet, action, role, reset } = req.body;
    if (!["Reviewer", "Analyst"].includes(role)) throw Error();
    const name = req.body.replay === true ? "vypractice" : "vy";
    const cookie = req.headers.cookie?.split("; ").find((s) => s.startsWith(name + "="))?.slice(name.length + 1) || "";
    let [id, actor, sig] = cookie.split(".");
    let state;
    if (reset === true || !packet) {
      if (action) throw Error();
      id = randomUUID();
      state = initial();
    } else {
      state = packet.state;
      if (!id || sig !== sign([id, actor]) || packet.sig !== sign([id, state]) || Date.now() - state.created > 864e5) throw Error();
      if (action) {
        if (actor !== role) throw Error();
        state = reduce(state, action, role);
      }
    }
    res.setHeader("Set-Cookie", name + "=" + id + "." + role + "." + sign([id, role]) + "; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400");
    res.json({ state, sig: sign([id, state]) });
  } catch {
    res.status(403).json({ error: "Request rejected. Check role and revision." });
  }
}
export {
  handler as default
};
