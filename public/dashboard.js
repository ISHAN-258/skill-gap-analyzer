import { $, api, showError } from "./api.js";
import { readResume } from "./reader.js";

const LEVEL = { 3: "Must have", 2: "Important", 1: "Good to have" };

// textContent only, so no data is ever treated as HTML
function el(tag, text = "", cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function list(id, items, none) {
  $(id).replaceChildren(...items);
  if (!items.length && none) $(id).append(el("li", none));
}

function busy(message) {
  $("busy").hidden = !message;
  $("busy-text").textContent = message || "";
  $("file").disabled = Boolean(message);
  $("file-label").classList.toggle("off", Boolean(message));
}

function handle(e, id) {
  if (e.status === 401) return location.assign("/");
  showError(id, e.message);
}

function show({ resume, gap }) {
  $("empty").hidden = Boolean(resume);
  $("results").hidden = !resume;
  if (!resume) return;
  $("file-label").textContent = "Upload a new resume";
  $("score").textContent = resume.score;
  $("checks").replaceChildren(...resume.checks.map((c) => {
    const row = el("tr");
    const head = el("th", c.label);
    head.scope = "row";
    if (c.tip) head.append(el("span", c.tip, "remark"));
    row.append(head, el("td", `${c.got} / ${c.max}`));
    return row;
  }));
  list("skills", resume.skills.map((s) => el("li", s)));
  $("no-skills").hidden = resume.skills.length > 0;
  showGap(gap);
}

function showGap(gap) {
  $("gap").hidden = !gap;
  if (!gap) return;
  document.querySelectorAll("[name=job]").forEach((r) => { r.checked = r.value === gap.job; });
  $("gap-title").textContent = `${gap.match}% match for ${gap.job}`;
  const total = gap.have.length + gap.missing.length;
  $("gap-summary").textContent = `You have ${gap.have.length} of ${total} skills and lack ${gap.missing.length}.`;
  list("have", gap.have.map((s) => el("li", s)), "None of the listed skills yet");
  list("missing", gap.missing.map((m) => {
    const item = el("li", m.skill);
    item.append(el("small", LEVEL[m.level]));
    return item;
  }), "Nothing from this list");
  $("missing").classList.toggle("crosses", gap.missing.length > 0);
  $("have").classList.toggle("ticks", gap.have.length > 0);
  $("plan-summary").textContent = gap.missing.length
    ? `About ${gap.total_weeks} weeks if you learn one skill at a time. This is an estimate.`
    : "You have every skill on this list. Build projects and start applying.";
  $("plan").replaceChildren(...gap.roadmap.flatMap((phase) => [
    el("h3", phase.title),
    ...phase.steps.map((s) => {
      const step = el("div", "", "step");
      step.append(
        el("span", s.from === s.to ? `Week ${s.from}` : `Week ${s.from}–${s.to}`, "week"),
        el("b", s.skill), el("span", `Learn: ${s.learn}`), el("span", `Build: ${s.project}`));
      return step;
    }),
  ]));
}

$("file").addEventListener("change", async () => {
  const file = $("file").files[0];
  if (!file) return;
  showError("error");
  try {
    const text = await readResume(file, busy);
    busy("Marking…");
    show(await api("resume", { text }));
    $("marks-title").focus();
  } catch (e) {
    handle(e, "error");
  } finally {
    busy("");
    $("file").value = "";
  }
});

$("jobs").addEventListener("change", async (event) => {
  showError("job-error");
  $("jobs").setAttribute("aria-busy", "true");
  const job = event.target.value;
  try {
    const { gap } = await api("gap", { job });
    // a newer choice may have been made while waiting
    if (document.querySelector("[name=job]:checked")?.value === job) showGap(gap);
  } catch (e) {
    $("gap").hidden = true;
    event.target.checked = false;
    handle(e, "job-error");
  } finally {
    $("jobs").removeAttribute("aria-busy");
  }
});

$("logout").addEventListener("click", async () => {
  try {
    await api("logout", {});
    location.assign("/");
  } catch (e) {
    handle(e, "error");
  }
});

$("delete-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("delete-error");
  try {
    await api("delete-account", { password: $("delete-password").value });
    location.assign("/");
  } catch (e) {
    handle(e, "delete-error");
  }
});

async function load() {
  showError("error");
  $("retry").hidden = true;
  busy("Loading your marksheet…");
  try {
    show(await api("me"));
  } catch (e) {
    $("retry").hidden = false;
    handle(e, "error");
  } finally {
    busy("");
  }
}
$("retry").addEventListener("click", load);
load();
