"use strict";

const steps = [
  { target: "profile-avatar", title: "Set up your profile", copy: "Click your profile picture to open your profile. It’s where you’ll add your education, projects, and experience.", art: 1 },
  { target: "add-section", title: "Add sections to your profile", copy: "Click Add profile section to see what you can include and choose what best shows your skills.", art: 2, editor: "sections" },
  { target: "open-to", title: "Set career preferences", copy: "Click Open to to choose the opportunities you want people to know you’re looking for.", art: 4, editor: "career" },
  { target: "edit-about", title: "Write about yourself", copy: "Click Edit About to open the bio editor. Introduce yourself with what you’re learning and what you’d like to do next.", art: 3, editor: "about" },
  { target: "add-service", title: "Add services you can provide", copy: "Click Add service to open the editor and list something you can help others with.", art: 2, editor: "services" },
  { target: "add-experience", title: "Showcase past experience", copy: "Click Add experience to add a role. Campus activities, volunteering, and part-time work all count.", art: 4, editor: "experience" },
  { target: "add-education", title: "Share your education history", copy: "Click Add education to enter your university, degree, and expected graduation date.", art: 2, editor: "education" }
];

const storageKey = "firstmark-des214-v1";
const $ = id => document.getElementById(id);
const app = $("app");
const coach = $("coach");
const editor = $("editor");
const complete = $("complete");
const initialProfile = { about: "", career: [], services: [], experience: [], education: [], projects: [], skills: [] };
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
const profile = { ...initialProfile, ...saved.profile };
let guide = Number.isInteger(saved.guide) && saved.guide >= 0 && saved.guide < steps.length ? saved.guide : null;
let finished = saved.finished === true;
let panel = null;
let target = null;
let returnFocus = null;
let isolated = [];
let started = saved.started === true;
let view = "intro";

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ profile, guide, finished, started })); } catch {}
}
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function chips(values) {
  return values.map(value => '<span class="chip">' + escapeHTML(value) + '</span>').join("");
}
function avatar() {
  return '<span class="avatar" aria-hidden="true">MR</span>';
}
function welcome() {
  return `<div class="welcome">
    <section><p class="eyebrow">Your first professional profile</p>
    <h1>Build your first<br><span>LinkedIn profile.</span></h1>
    <p class="welcome-copy">Build a profile around what you’re learning, what you’ve done, and where you want to go next.</p>
    <button class="primary" data-action="start">Start demo <span aria-hidden="true">→</span></button>
    <p class="small credit">Unofficial DES214 UX prototype · Arshia &amp; Hoda</p></section>
    <div class="hero-art"><img src="./assets/mascot-1.png" alt="A blue folder mascot waving"></div>
  </div>`;
}
function home() {
  return `<div class="wrap">
    <p class="eyebrow">Home feed</p><h1 class="page-title" tabindex="-1">Welcome, Maya.</h1>
    <p class="muted">See what’s happening in your campus and early-career community.</p>
    <div class="layout feed-layout">
      <section class="card" aria-label="Your profile"><div class="cover mini-cover"></div>
        <div class="identity">
          <a class="avatar" href="#profile" id="profile-avatar" aria-label="Open Maya Rivera’s profile">MR</a>
          <h2>Maya Rivera</h2><p class="small muted">Visual communication student</p>
          <a class="small quiet" href="#profile">View profile</a>
        </div>
      </section>
      <section class="stack" aria-label="Community posts">
        <article class="card pad"><header class="feed-head"><span class="avatar" aria-hidden="true">CS</span><div><h2>Campus Studio</h2><p class="small muted">Student design community · 2h</p></div></header>
          <p>Have a class project you’re proud of? Bring it to Friday’s portfolio circle and get feedback from fellow students.</p>
          <div class="feed-art"><span class="eyebrow">Campus Studio</span><strong>Portfolio<br>open studio</strong></div>
        </article>
        <article class="card pad"><header class="feed-head"><span class="avatar" aria-hidden="true">CD</span><div><h2>Career Desk</h2><p class="small muted">Campus career center · 5h</p></div></header>
          <p>Volunteering, student societies, and class projects give you concrete examples to talk about in interviews.</p>
        </article>
      </section>
      <aside class="card pad rail"><h2>Upcoming on campus</h2><p><strong>Portfolio circle</strong><br><span class="small muted">Friday · Design Commons</span></p><hr><h2>Profile walkthrough</h2><p class="small muted">Build out your profile with a seven-step guide.</p><button class="secondary" data-action="start">Start guide</button></aside>
    </div>
  </div>`;
}
function section(title, id, action, label, content, placeholder) {
  return `<section class="card pad">
    <div class="section-heading"><h2>${title}</h2><button class="icon-btn" id="${id}" data-editor="${action}" aria-label="${label}" title="${label}">${action === "about" ? "✎" : "+"}</button></div>
    ${content || '<p class="muted small">' + placeholder + '</p>'}
  </section>`;
}
function entries(items) {
  return items.map(({ title, subtitle, detail }) => `<div class="entry"><strong class="saved-text">${escapeHTML(title)}</strong><p class="muted small saved-text">${escapeHTML(subtitle)}</p><p class="small saved-text">${escapeHTML(detail)}</p></div>`).join("");
}
function profilePage() {
  return `<div class="wrap">
    <p class="eyebrow">My profile</p>
    <div class="layout profile-layout">
      <div class="stack">
        <section class="card profile-hero">
          <div class="cover"></div>
          <div class="identity">${avatar()}
            <h1 tabindex="-1">Maya Rivera</h1>
            <p>Visual communication student · Aspiring digital designer</p>
            <p class="small muted profile-detail">Los Angeles, California</p>
            ${chips(profile.career)}
            <div class="profile-actions"><button class="primary" id="open-to" data-editor="career">Open to</button><button class="secondary" id="add-section" data-editor="sections">Add profile section</button></div>
          </div>
        </section>
        ${section("About", "edit-about", "about", "Edit About", profile.about && '<p class="saved-text">' + escapeHTML(profile.about) + '</p>', "Introduce yourself and share what you’re working toward.")}
        ${section("Services", "add-service", "services", "Add service", chips(profile.services), "Show what you can help people with.")}
        ${section("Experience", "add-experience", "experience", "Add experience", entries(profile.experience), "Add a campus role, volunteer position, internship, or job.")}
        ${section("Education", "add-education", "education", "Add education", entries(profile.education), "Add your university, degree, and expected graduation.")}
        ${profile.projects.length ? section("Projects", "add-project", "projects", "Add project", entries(profile.projects), "") : ""}
        ${profile.skills.length ? section("Skills", "add-skill", "skills", "Add skill", chips(profile.skills), "") : ""}
      </div>
      <aside class="card pad rail">
        <h2>Profile walkthrough</h2><p class="muted small">Revisit the seven steps anytime. Your profile edits are saved in this browser.</p>
        <button class="secondary" id="replay" data-action="start">Replay guide <span aria-hidden="true">↗</span></button>
      </aside>
    </div>
  </div>`;
}
function setView(next) {
  view = next;
  const hash = next === "intro" ? "#welcome" : "#" + next;
  if (location.hash !== hash) history.replaceState(null, "", hash);
}
function render() {
  clearSpotlight();
  app.innerHTML = view === "home" ? home() : view === "profile" ? profilePage() : welcome();
  for (const name of ["home", "profile"]) {
    const link = $("nav-" + name);
    if (view === name) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (guide !== null) showSpotlight();
}
function clearSpotlight() {
  if (target) {
    target.classList.remove("spotlight");
    target.removeAttribute("aria-describedby");
  }
  isolated.forEach(element => { element.inert = false; });
  isolated = [];
  target = null;
  coach.hidden = true;
  $("shade").hidden = true;
}
function isolateTarget() {
  for (let current = target; current !== document.body; current = current.parentElement) {
    for (const sibling of current.parentElement.children) {
      if (sibling === current || [coach, $("shade"), editor, complete].includes(sibling) || sibling.inert) continue;
      sibling.inert = true;
      isolated.push(sibling);
    }
  }
}
function placeCoach() {
  if (!target || coach.hidden) return;
  const rect = target.getBoundingClientRect();
  const w = coach.offsetWidth;
  const h = coach.offsetHeight;
  const gap = 17;
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  let left = clamp(rect.left, 14, innerWidth - w - 14);
  let top = rect.bottom + gap;
  if (innerWidth > 640 && rect.right + gap + w <= innerWidth - 14) {
    left = rect.right + gap;
    top = rect.top + (rect.height - h) / 2;
  } else if (innerWidth > 640 && rect.left - gap - w >= 14) {
    left = rect.left - gap - w;
    top = rect.top + (rect.height - h) / 2;
  } else if (top + h > innerHeight - 14) {
    top = rect.top - gap - h;
  }
  // On very short viewports, preserve separation even if scrolling is needed.
  const adjacent = left >= rect.right + gap || left + w <= rect.left - gap;
  if (adjacent) top = clamp(top, 10, innerHeight - h - 10);
  else if (top < 10 && rect.bottom + gap + h <= innerHeight) top = rect.bottom + gap;
  if (rect.bottom < 0 || rect.top > innerHeight) top = clamp(top, 10, innerHeight - h - 10);
  coach.style.left = left + "px";
  coach.style.top = top + "px";
}
function showSpotlight() {
  const step = steps[guide];
  target = $(step.target);
  if (!target) return;
  $("step-count").textContent = "Step " + (guide + 1) + " of " + steps.length;
  $("step-title").textContent = step.title;
  $("step-copy").textContent = step.copy;
  $("guide-art").src = "./assets/mascot-" + step.art + ".png";
  $("back").disabled = guide === 0;
  target.classList.add("spotlight");
  target.setAttribute("aria-describedby", "step-count step-title step-copy");
  $("shade").hidden = false;
  coach.hidden = false;
  isolateTarget();
  target.scrollIntoView({ block: "center", inline: "nearest" });
  if (innerWidth <= 640 && target.getBoundingClientRect().bottom + coach.offsetHeight + 30 > innerHeight) {
    const rect = target.getBoundingClientRect();
    if (rect.top < coach.offsetHeight + 25) window.scrollBy(0, rect.bottom + coach.offsetHeight + 30 - innerHeight);
  }
  placeCoach();
  target.focus({ preventScroll: true });
}
function goToStep(index) {
  if (editor.open) editor.close();
  panel = null;
  guide = index < steps.length ? index : null;
  finished = guide === null;
  setView(index === 0 ? "home" : "profile");
  persist();
  render();
  if (finished) {
    window.scrollTo(0, 0);
    complete.showModal();
  }
}
function endGuide() {
  guide = null;
  finished = false;
  persist();
  render();
  app.querySelector("h1").focus({ preventScroll: true });
}
function dismissComplete() {
  finished = false;
  persist();
  complete.close();
  app.querySelector("h1").focus({ preventScroll: true });
}
const opportunities = ["Internships", "Entry-level roles", "Part-time work", "Volunteering"];
const panels = {
  sections: { title: "Add profile section", hint: "Choose a section to add an entry, or continue to career preferences." },
  career: { title: "Open to", hint: "Choose the opportunities you’d like to show on your profile." },
  about: { title: "Edit About", hint: "Example: I’m a visual communication student interested in accessible design. In class, I’ve built a campus events site, and I’d like to keep learning through a design internship." },
  services: { title: "Add service", hint: "Think about a skill someone could ask you for help with, such as proofreading, tutoring, or slide design." },
  experience: { title: "Add experience", hint: "You can include volunteering, a student club role, a campus job, or part-time work." },
  education: { title: "Add education", hint: "If you’re still studying, use your expected graduation month." },
  projects: { title: "Add project", hint: "You can add a class assignment, personal project, or portfolio piece." },
  skills: { title: "Add skill", hint: "Name a skill you’ve practiced through classes, projects, or activities." }
};
function field(label, name, placeholder = "", type = "text") {
  return `<label class="field">${label}<input type="${type}" name="${name}" placeholder="${placeholder}" maxlength="140" required></label>`;
}
function panelFields(name) {
  switch (name) {
    case "sections":
      return Object.entries({ about: "About", experience: "Experience", education: "Education", projects: "Projects", services: "Services", skills: "Skills" }).map(([key, title]) =>
        `<button class="secondary" type="button" data-section="${key}">+ ${title}</button>`).join("");
    case "career":
      return opportunities.map(option => `<label class="choice"><input type="checkbox" name="career" value="${option}" ${profile.career.includes(option) ? "checked" : ""}>${option}</label>`).join("");
    case "about":
      return `<label class="field">Bio<textarea name="bio" maxlength="600" placeholder="Tell people what you’re learning and what you’d like to do next.">${escapeHTML(profile.about)}</textarea></label>`;
    case "services": return field("Service or skill", "name", "e.g. Presentation design");
    case "experience":
      return field("Role", "title", "e.g. Volunteer designer") + field("Organization", "subtitle", "e.g. Student arts society") +
        '<label class="field">What you did (optional)<textarea name="detail" maxlength="400" placeholder="e.g. Designed event flyers and coordinated print orders."></textarea></label>';
    case "education":
      return field("University", "title", "e.g. Westfield University") + field("Degree", "subtitle", "e.g. BFA in Visual Communication") +
        field("Graduation month", "detail", "", "month");
    case "projects":
      return field("Project name", "title", "e.g. Campus events website") +
        '<label class="field">Description (optional)<textarea name="detail" maxlength="400"></textarea></label>';
    case "skills": return field("Skill", "name", "e.g. Usability testing");
  }
}
function openPanel(name, viaMenu = false) {
  if (!viaMenu) returnFocus = document.activeElement;
  panel = name;
  clearSpotlight();
  const { title, hint } = panels[name];
  const menu = name === "sections";
  const guided = guide !== null;
  const guidance = name === "sections"
    ? guided ? hint : "Choose a section to add an entry to your profile."
    : hint;
  editor.innerHTML = `<div class="dialog-body">
    ${guided ? '<p class="guide-meta">Step ' + (guide + 1) + ' of ' + steps.length + '</p>' : ""}
    <h2 id="editor-title" tabindex="-1">${title}</h2><p class="muted small">${guidance}</p>
    <form>
      ${panelFields(name)}
      <div class="dialog-actions">
        ${viaMenu ? '<button type="button" class="quiet" data-dialog="menu">Back to sections</button>' : guided && guide > 0 ? '<button type="button" class="quiet" data-dialog="back">Back</button>' : ""}
        ${guided ? '<button type="button" class="quiet" data-dialog="exit">Exit guide</button>' : ""}
        ${!menu || guided ? '<button type="button" class="secondary" data-dialog="skip">' + (guided ? "Skip" : "Cancel") + '</button>' : ""}
        <button class="primary" type="${menu ? "button" : "submit"}" ${menu ? 'data-dialog="done"' : ""}>${menu ? guided ? "Continue" : "Done" : guided ? "Save and continue" : "Save"}</button>
      </div>
    </form>
  </div>`;
  if (!editor.open) editor.showModal();
  editor.scrollTop = 0;
  $("editor-title").focus();
}
function closePanel(advance) {
  const triggerId = returnFocus?.id;
  editor.close();
  panel = null;
  if (guide !== null && advance) {
    goToStep(guide + 1);
  } else {
    render();
    if (guide === null) ($(triggerId) || $("add-section"))?.focus({ preventScroll: true });
  }
}
function storePanel(form) {
  const data = new FormData(form);
  const value = name => (data.get(name) || "").trim();
  if (panel === "career") profile.career = data.getAll("career");
  else if (panel === "about") profile.about = value("bio");
  else if (panel === "services" || panel === "skills") {
    const name = value("name");
    if (!profile[panel].includes(name)) profile[panel].push(name);
  } else {
    let detail = value("detail");
    if (panel === "education") {
      const month = new Date(detail + "-01T00:00:00Z");
      if (!Number.isNaN(month.valueOf())) detail = "Graduation · " + new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(month);
    }
    profile[panel].push({ title: value("title"), subtitle: value("subtitle"), detail });
  }
  persist();
  closePanel(true);
}
app.addEventListener("click", event => {
  const clicked = event.target.closest("a,button");
  if (!clicked) return;
  if (guide !== null && clicked !== target) {
    event.preventDefault();
    return;
  }
  if (clicked.dataset.action === "start") {
    started = true;
    goToStep(0);
  } else if (clicked.id === "profile-avatar" && guide === 0) {
    event.preventDefault();
    goToStep(1);
  } else if (clicked.dataset.editor) {
    openPanel(guide === null ? clicked.dataset.editor : steps[guide].editor);
  }
});
editor.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.section) openPanel(button.dataset.section, true);
  else if (button.dataset.dialog === "menu") openPanel("sections", true);
  else if (button.dataset.dialog === "back") goToStep(guide - 1);
  else if (button.dataset.dialog === "exit") {
    editor.close();
    panel = null;
    endGuide();
  } else if (button.dataset.dialog) closePanel(true);
});
editor.addEventListener("submit", event => {
  event.preventDefault();
  if (panel === "sections") return;
  for (const input of event.target.querySelectorAll('input[type="text"][required]')) {
    if (!input.value.trim()) {
      input.setCustomValidity("Enter a value before saving.");
      input.reportValidity();
      return;
    }
  }
  storePanel(event.target);
});
editor.addEventListener("input", event => event.target.setCustomValidity?.(""));
editor.addEventListener("cancel", event => {
  event.preventDefault();
  closePanel(false);
});
$("back").addEventListener("click", () => goToStep(guide - 1));
$("skip").addEventListener("click", () => goToStep(guide + 1));
$("exit").addEventListener("click", endGuide);
complete.addEventListener("click", dismissComplete);
complete.addEventListener("cancel", event => {
  event.preventDefault();
  dismissComplete();
});
document.addEventListener("keydown", event => {
  if (!target || coach.hidden) return;
  if (event.key === "Escape") endGuide();
  if (event.key !== "Tab") return;
  const controls = [target, ...coach.querySelectorAll("button:not(:disabled)")];
  const index = controls.indexOf(document.activeElement);
  const next = event.shiftKey ? (index <= 0 ? controls.length - 1 : index - 1) : (index + 1) % controls.length;
  event.preventDefault();
  controls[next].focus({ preventScroll: true });
});
window.addEventListener("scroll", placeCoach, { passive: true });
window.addEventListener("resize", () => {
  if (target) target.scrollIntoView({ block: "center", inline: "nearest" });
  placeCoach();
});
window.addEventListener("hashchange", () => {
  if (guide !== null || complete.open || editor.open) {
    setView(view);
    return;
  }
  started = true;
  setView(location.hash === "#welcome" ? "intro" : location.hash === "#profile" ? "profile" : "home");
  persist();
  render();
  window.scrollTo(0, 0);
  app.querySelector("h1").focus({ preventScroll: true });
});

if (finished || (guide !== null && guide > 0)) setView("profile");
else if (guide === 0) setView("home");
else if (location.hash === "#welcome") setView("intro");
else if (location.hash === "#profile") setView("profile");
else if (location.hash === "#home" || started) setView("home");
render();
if (finished) complete.showModal();
