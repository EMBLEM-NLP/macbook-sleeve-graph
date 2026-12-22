"use strict";

const byId = new Map(release.milestones.map(item => [item.id, item]));
const models = { air: "Air 13 M5", pro: "Pro 14 M5 Max", shared: "Air + Pro" };
const statusText = { active: "Active review", baseline: "Paper-proof baseline", stale: "Stale", open: "Prepare open" };
const defaults = {
  drawings: { both: "pro-proof", air: "air-sheet", pro: "pro-proof" },
  cricut: { both: "combined-native-draft", air: "air-native", pro: "pro-native-draft" },
  timeline: { both: "pro-proof", air: "air-sheet", pro: "pro-proof" }
};
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "UTC"
});

const viewRoot = document.getElementById("view");
const detail = document.getElementById("detail");
const controls = [...document.querySelectorAll(".views button, .models button")];
const observer = new ResizeObserver(() => drawEdges());
let choices = new Map();
let state;

function el(tag, className = "", label = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = label;
  return element;
}

function dateLabel(iso) {
  return dateFormat.format(new Date(iso));
}

function timestamp(iso, mode = "date and time") {
  const moment = iso.slice(11, -1);
  const clock = moment ? moment + " UTC" : "Date recorded";
  const label = moment ? dateLabel(iso) + " · " + clock : dateLabel(iso);
  const marker = el("time", "", mode === "time" ? clock : label);
  marker.dateTime = iso;
  marker.title = label;
  return marker;
}

function stateFromUrl() {
  const params = new URLSearchParams(location.hash.slice(1));
  const view = params.get("view");
  const model = params.get("model");
  return {
    view: Object.hasOwn(defaults, view) ? view : "drawings",
    model: ["both", "air", "pro"].includes(model) ? model : "both",
    selected: params.get("asset")
  };
}

function rememberSelection() {
  const hash = new URLSearchParams({
    view: state.view, model: state.model, asset: state.selected
  });
  history.replaceState(null, "", "#" + hash);
}

function visibleModel(item) {
  return state.model === "both" || item.model === state.model || item.model === "shared";
}

function decorate(button, item) {
  button.type = "button";
  button.dataset.tone = item.model;
  button.dataset.status = item.status;
  button.setAttribute("aria-controls", "detail");
  button.addEventListener("click", () => select(item.id));
  choices.set(item.id, button);
  return button;
}

function node(item) {
  const button = decorate(el("button", "node"), item);
  button.append(el("span", "node-title", item.title), el("span", "node-meta", item.revision));
  if (item.status === "stale" || item.status === "open") {
    button.append(el("span", "node-status", statusText[item.status]));
  }
  return button;
}

function renderMap(spec) {
  const scroll = el("div", "map-scroll");
  scroll.setAttribute("role", "region");
  scroll.setAttribute("aria-label", spec.title + " graph");
  scroll.tabIndex = 0;
  const map = el("div", "map");
  const canvas = el("canvas", "edges");
  canvas.setAttribute("aria-hidden", "true");
  const columns = el("div", "columns matrix");
  columns.setAttribute("aria-hidden", "true");
  columns.append(...spec.columns.map(label => el("span", "", label)));
  map.append(canvas, columns);
  for (const lane of spec.lanes) {
    if (!visibleModel(lane)) continue;
    const section = el("section", "lane");
    section.dataset.lane = lane.model;
    const grid = el("div", "matrix");
    for (const id of lane.rows.flat()) {
      const item = byId.get(id);
      grid.append(item && visibleModel(item) ? node(item) : el("span"));
    }
    section.append(el("h3", "", lane.title), grid);
    map.append(section);
  }
  scroll.append(map);
  viewRoot.append(scroll);
  observer.observe(map);
}

function renderTimeline() {
  const dates = new Map();
  const items = release.milestones
    .filter(item => item.time && visibleModel(item))
    .sort((a, b) => b.time.localeCompare(a.time));
  for (const item of items) {
    const day = item.time.slice(0, 10);
    if (!dates.has(day)) dates.set(day, []);
    dates.get(day).push(item);
  }

  const timeline = el("div", "timeline");
  for (const [day, entries] of dates) {
    const row = el("section", "day");
    const events = el("ul", "events");
    for (const item of entries) {
      const button = decorate(el("button", "event"), item);
      const flag = item.status === "stale" ? " · Stale" : "";
      button.append(
        el("strong", "", item.title + flag),
        el("span", "", models[item.model] + " · " + item.event),
        timestamp(item.time, "time")
      );
      const event = el("li");
      event.append(button);
      events.append(event);
    }
    row.append(timestamp(day), events);
    timeline.append(row);
  }
  viewRoot.append(timeline);
}

function diagramEdges() {
  return release.relationships.filter(edge => choices.has(edge.from) && choices.has(edge.to));
}

function render() {
  observer.disconnect();
  choices = new Map();
  viewRoot.replaceChildren();
  const spec = release.views[state.view];
  const title = document.getElementById("view-title");
  const summary = document.getElementById("summary");
  document.getElementById("legend").hidden = !spec;
  if (spec) {
    renderMap(spec);
    title.textContent = spec.title;
    summary.textContent = choices.size + " milestones · " + diagramEdges().length + " links";
  } else {
    renderTimeline();
    title.textContent = "Revision timeline";
    summary.textContent = choices.size + " dated milestones · UTC";
  }
  for (const control of controls) {
    const active = control.dataset.view === state.view || control.dataset.model === state.model;
    control.setAttribute("aria-pressed", String(active));
  }
  const selection = choices.has(state.selected) ? state.selected : defaults[state.view][state.model];
  select(selection, false);
}

function fact(label, value) {
  const row = el("div");
  const data = el("dd");
  data.append(value);
  row.append(el("dt", "", label), data);
  return row;
}

function reveal(id) {
  if (choices.has(id)) {
    select(id);
  } else {
    const item = byId.get(id);
    state.model = visibleModel(item) ? state.model : item.model;
    const spec = release.views[state.view];
    if (!spec?.lanes.some(lane => lane.rows.flat().includes(id))) {
      state.view = release.views.drawings.lanes.some(lane => lane.rows.flat().includes(id))
        ? "drawings" : "cricut";
    }
    state.selected = id;
    render();
    rememberSelection();
  }
  choices.get(id)?.focus();
}

function relationshipsFor(id, inbound) {
  const linked = release.relationships.filter(edge => (inbound ? edge.to : edge.from) === id);
  if (!linked.length) return;
  const section = el("section", "links");
  const list = el("ul");
  section.append(el("h3", "", inbound ? "Inputs and history" : "Downstream milestones"), list);
  for (const edge of linked) {
    const item = byId.get(inbound ? edge.from : edge.to);
    const button = el("button", "relationship");
    button.type = "button";
    button.dataset.tone = item.model;
    button.dataset.status = item.status;
    const arrow = el("span", "relationship-arrow", "↗");
    arrow.setAttribute("aria-hidden", "true");
    const label = inbound && edge.superseded ? "Replaces" : edge.label;
    button.append(el("span", "relationship-name", item.title), el("span", "relationship-label", label), arrow);
    button.addEventListener("click", () => reveal(item.id));
    const row = el("li");
    row.append(button);
    list.append(row);
  }
  detail.append(section);
}

function select(id, remember = true) {
  state.selected = id;
  const item = byId.get(id);
  for (const [candidate, button] of choices) button.setAttribute("aria-pressed", String(candidate === id));
  const title = el("h2", "", item.title);
  title.id = "selected-title";
  const status = el("span", "status", statusText[item.status]);
  status.dataset.tone = item.model;
  status.dataset.status = item.status;
  const facts = el("dl", "facts");
  facts.append(fact("Revision", item.revision));
  if (item.time) facts.append(fact(item.event, timestamp(item.time)));
  detail.replaceChildren(
    el("p", "selection-kind", models[item.model] + " · " + item.kind),
    title, status, el("p", "description", item.description), facts
  );
  relationshipsFor(id, true);
  relationshipsFor(id, false);
  drawEdges();
  if (remember) rememberSelection();
}

function curve(from, to) {
  const y1 = from.top + from.height / 2;
  const y2 = to.top + to.height / 2;
  if (Math.abs(from.left - to.left) < 2) {
    const down = y2 > y1;
    const x = from.left + from.width / 2;
    return [
      [x, down ? from.bottom : from.top],
      [x, down ? to.top - 2 : to.bottom + 2]
    ];
  }
  const start = from.right;
  const end = to.left - 2;
  if (Math.abs(y1 - y2) < 1 && end - start < 45) {
    return [[start, y1], [end, y2]];
  }
  if (end - start < 45) {
    return [[start, y1], [(start + end) / 2, y1], [(start + end) / 2, y2], [end, y2]];
  }
  const gap = y2 > y1 ? from.bottom + 8 : from.top - 8;
  return [[start, y1], [start + 10, y1], [start + 10, gap], [end - 11, gap], [end - 11, y2], [end, y2]];
}

function line(context, points) {
  context.beginPath();
  context.moveTo(...points[0]);
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const next = points[i + 1];
    context.arcTo(x, y, ...next, 5);
  }
  const [tipX, tipY] = points.at(-1);
  const [tailX, tailY] = points.at(-2);
  context.lineTo(tipX, tipY);
  context.stroke();
  context.setLineDash([]);
  const angle = Math.atan2(tipY - tailY, tipX - tailX);
  context.beginPath();
  context.moveTo(tipX - 5 * Math.cos(angle - .57), tipY - 5 * Math.sin(angle - .57));
  context.lineTo(tipX, tipY);
  context.lineTo(tipX - 5 * Math.cos(angle + .57), tipY - 5 * Math.sin(angle + .57));
  context.stroke();
}

function drawEdges() {
  const canvas = viewRoot.querySelector("canvas");
  if (!canvas) return;
  const bounds = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio || 1, 3);
  canvas.width = Math.ceil(bounds.width * scale);
  canvas.height = Math.ceil(bounds.height * scale);
  const context = canvas.getContext("2d");
  if (!context) return;
  context.scale(scale, scale);
  context.lineCap = "round";
  context.lineJoin = "round";
  const style = getComputedStyle(canvas);
  const positions = new Map([...choices].map(([id, node]) => {
    const r = node.getBoundingClientRect();
    return [id, {
      left: r.left - bounds.left, right: r.right - bounds.left,
      top: r.top - bounds.top, bottom: r.bottom - bounds.top,
      width: r.width, height: r.height
    }];
  }));
  const active = edge => edge.from === state.selected || edge.to === state.selected;
  const edges = diagramEdges().sort((a, b) => Number(active(a)) - Number(active(b)));
  for (const edge of edges) {
    const color = edge.superseded ? "stale" : byId.get(edge.from).model;
    context.strokeStyle = style.getPropertyValue("--" + color);
    context.globalAlpha = active(edge) ? .96 : .62;
    context.lineWidth = active(edge) ? 2 : 1.4;
    context.setLineDash(edge.superseded ? [4, 4] : []);
    line(context, curve(positions.get(edge.from), positions.get(edge.to)));
  }
}

for (const control of controls) {
  control.addEventListener("click", () => {
    if (control.dataset.view) state.view = control.dataset.view;
    if (control.dataset.model) state.model = control.dataset.model;
    render();
    rememberSelection();
  });
}

function readLocation() {
  state = stateFromUrl();
  render();
}

document.getElementById("snapshot").replaceWith(timestamp(release.snapshot));
window.addEventListener("hashchange", readLocation);
readLocation();
