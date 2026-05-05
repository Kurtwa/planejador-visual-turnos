const STORAGE_KEY = "visualShiftPlanner";
const DAY_MINUTES = 24 * 60;
const FALLBACK_TIMELINE_WIDTH = 960;
const DEFAULT_SHIFT_START = 8 * 60;
const DEFAULT_SHIFT_DURATION = 8 * 60;
const DEFAULT_BREAK_DURATION = 60;
const CATEGORIES = ["Recepcao", "Faxina", "Vendas", "Seguranca", "Operacao"];
const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#9333ea", "#f97316", "#0891b2"];

const rows = document.getElementById("rows");
const hourScale = document.getElementById("hourScale");
const employeeTemplate = document.getElementById("employeeTemplate");
const summary = document.getElementById("summary");
const totalHours = document.getElementById("totalHours");
const coverageNow = document.getElementById("coverageNow");
const gapCount = document.getElementById("gapCount");
const openEmployeeModalBtn = document.getElementById("openEmployeeModalBtn");
const openShiftModalBtn = document.getElementById("openShiftModalBtn");
const openDashboardBtn = document.getElementById("openDashboardBtn");
const openCategoryModalBtn = document.getElementById("openCategoryModalBtn");
const openSettingsBtn = document.getElementById("openSettingsBtn");
const employeeDialog = document.getElementById("employeeDialog");
const employeeForm = document.getElementById("employeeForm");
const employeeDialogTitle = document.getElementById("employeeDialogTitle");
const closeEmployeeDialogBtn = document.getElementById("closeEmployeeDialogBtn");
const cancelEmployeeBtn = document.getElementById("cancelEmployeeBtn");
const nameInput = document.getElementById("nameInput");
const categoryInput = document.getElementById("categoryInput");
const categoryOptions = document.getElementById("categoryOptions");
const newCategoryInput = document.getElementById("newCategoryInput");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const categoryChips = document.getElementById("categoryChips");
const colorInput = document.getElementById("colorInput");
const phoneInput = document.getElementById("phoneInput");
const emailInput = document.getElementById("emailInput");
const employeeCodeInput = document.getElementById("employeeCodeInput");
const notesInput = document.getElementById("notesInput");
const saveEmployeeBtn = document.getElementById("saveEmployeeBtn");
const exportBtn = document.getElementById("exportBtn");
const clearBtn = document.getElementById("clearBtn");
const stepButtons = [...document.querySelectorAll(".stepBtn")];
const criticalStart = document.getElementById("criticalStart");
const criticalEnd = document.getElementById("criticalEnd");
const settingsDialog = document.getElementById("settingsDialog");
const settingsForm = document.getElementById("settingsForm");
const closeSettingsDialogBtn = document.getElementById("closeSettingsDialogBtn");
const cancelSettingsBtn = document.getElementById("cancelSettingsBtn");
const companyNameInput = document.getElementById("companyNameInput");
const businessStartInput = document.getElementById("businessStartInput");
const businessEndInput = document.getElementById("businessEndInput");
const defaultDurationInput = document.getElementById("defaultDurationInput");
const minCoverageInput = document.getElementById("minCoverageInput");
const companyNotesInput = document.getElementById("companyNotesInput");
const categoryDialog = document.getElementById("categoryDialog");
const categoryForm = document.getElementById("categoryForm");
const closeCategoryDialogBtn = document.getElementById("closeCategoryDialogBtn");
const cancelCategoryBtn = document.getElementById("cancelCategoryBtn");
const shiftDialog = document.getElementById("shiftDialog");
const shiftForm = document.getElementById("shiftForm");
const shiftDialogTitle = document.getElementById("shiftDialogTitle");
const closeShiftDialogBtn = document.getElementById("closeShiftDialogBtn");
const cancelShiftBtn = document.getElementById("cancelShiftBtn");
const shiftEmployeeInput = document.getElementById("shiftEmployeeInput");
const shiftStartInput = document.getElementById("shiftStartInput");
const shiftHoursInput = document.getElementById("shiftHoursInput");
const shiftHasBreakInput = document.getElementById("shiftHasBreakInput");
const breakStartInput = document.getElementById("breakStartInput");
const breakDurationInput = document.getElementById("breakDurationInput");
const dashboardDialog = document.getElementById("dashboardDialog");
const closeDashboardDialogBtn = document.getElementById("closeDashboardDialogBtn");
const cancelDashboardBtn = document.getElementById("cancelDashboardBtn");
const dashboardRoleFilter = document.getElementById("dashboardRoleFilter");
const dashboardEmployeeFilter = document.getElementById("dashboardEmployeeFilter");
const dashboardCards = document.getElementById("dashboardCards");
const dashboardRoleBars = document.getElementById("dashboardRoleBars");
const dashboardEmployeeBars = document.getElementById("dashboardEmployeeBars");
const dashboardInsights = document.getElementById("dashboardInsights");
const deleteEmployeeDialog = document.getElementById("deleteEmployeeDialog");
const deleteEmployeeMessage = document.getElementById("deleteEmployeeMessage");
const closeDeleteEmployeeDialogBtn = document.getElementById("closeDeleteEmployeeDialogBtn");
const cancelDeleteEmployeeBtn = document.getElementById("cancelDeleteEmployeeBtn");
const confirmDeleteEmployeeBtn = document.getElementById("confirmDeleteEmployeeBtn");
const deleteShiftDialog = document.getElementById("deleteShiftDialog");
const deleteShiftMessage = document.getElementById("deleteShiftMessage");
const closeDeleteShiftDialogBtn = document.getElementById("closeDeleteShiftDialogBtn");
const cancelDeleteShiftBtn = document.getElementById("cancelDeleteShiftBtn");
const confirmDeleteShiftBtn = document.getElementById("confirmDeleteShiftBtn");

const DEFAULT_SETTINGS = {
  companyName: "",
  businessStart: "08:00",
  businessEnd: "18:00",
  defaultDuration: 8,
  minCoverage: 1,
  notes: ""
};

let planner = {
  step: 15,
  settings: { ...DEFAULT_SETTINGS },
  categories: [...CATEGORIES],
  employees: [
    employee("Ana Silva", "Recepcao", "#2563eb", [{ start: 7 * 60, end: 13 * 60 }]),
    employee("Bruno Costa", "Vendas", "#16a34a", [{ start: 10 * 60, end: 19 * 60 }]),
    employee("Carla Mendes", "Faxina", "#f97316", [{ start: 14 * 60, end: 22 * 60 }])
  ]
};

let dragState = null;
let editingEmployeeId = null;
let editingShift = null;
let pendingDeleteEmployeeId = null;
let pendingDeleteShift = null;

function uid() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function employee(name, category, color, shifts = [], details = {}) {
  return {
    id: uid(),
    name,
    category,
    color,
    phone: details.phone || "",
    email: details.email || "",
    code: details.code || "",
    notes: details.notes || "",
    shifts: shifts.map((shift) => ({ ...shift, id: uid() }))
  };
}

function storageGet(callback) {
  if (globalThis.chrome?.storage?.local) {
    chrome.storage.local.get({ [STORAGE_KEY]: null }, (result) => callback(result[STORAGE_KEY]));
    return;
  }

  callback(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"));
}

function storageSet(value) {
  if (globalThis.chrome?.storage?.local) {
    chrome.storage.local.set({ [STORAGE_KEY]: value });
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

function save() {
  storageSet(planner);
}

function minutesToTime(minutes) {
  const normalized = Math.max(0, Math.min(DAY_MINUTES, minutes));
  const hour = Math.floor(normalized / 60);
  const minute = normalized % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function timeToMinutes(value) {
  const [hour = 0, minute = 0] = String(value || "00:00").split(":").map(Number);
  return Math.max(0, Math.min(DAY_MINUTES, hour * 60 + minute));
}

function parseDurationInput(input, fallback = DEFAULT_SHIFT_DURATION) {
  const hours = Number(String(input?.value || "").replace(",", "."));
  const duration = Number.isFinite(hours) && hours > 0 ? hours * 60 : fallback;
  return Math.max(planner.step, Math.min(DAY_MINUTES, Math.round(duration / planner.step) * planner.step));
}

function settingsDurationMinutes() {
  return Math.max(planner.step, Math.min(DAY_MINUTES, Number(planner.settings.defaultDuration || 8) * 60));
}

function durationInputToMinutes() {
  return settingsDurationMinutes();
}

function shiftNeedsBreak(duration) {
  return duration >= 6 * 60;
}

function durationMinutesToHours(minutes) {
  const hours = minutes / 60;
  return hours.toFixed(hours % 1 ? 2 : 0).replace(/0$/, "").replace(/\.$/, "");
}

function formatDuration(minutes) {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours && mins) return `${hours}h${String(mins).padStart(2, "0")}`;
  if (hours) return `${hours}h`;
  return `${mins}m`;
}

function makeShift(start = DEFAULT_SHIFT_START, duration = durationInputToMinutes()) {
  const range = timelineRange();
  const safeStart = Math.max(range.start, Math.min(range.end - planner.step, start));
  const shift = {
    id: uid(),
    start: safeStart,
    end: Math.min(range.end, safeStart + duration),
    breaks: []
  };
  shift.breaks = shiftNeedsBreak(shift.end - shift.start) ? [makeDefaultBreak(shift)] : [];
  return shift;
}

function makeBreak(start, duration) {
  return {
    id: uid(),
    start,
    end: start + duration
  };
}

function timelineRange() {
  return timelineRangeFromSettings(planner.settings);
}

function timelineRangeFromSettings(settings) {
  const start = timeToMinutes(settings.businessStart);
  const rawEnd = timeToMinutes(settings.businessEnd);
  const end = rawEnd > start ? rawEnd : DAY_MINUTES;
  return {
    start,
    end,
    duration: Math.max(planner.step, end - start)
  };
}

function timelineWidth() {
  return hourScale?.getBoundingClientRect().width || FALLBACK_TIMELINE_WIDTH;
}

function pxToMinutes(px) {
  const range = timelineRange();
  return range.start + Math.round((px / timelineWidth()) * range.duration / planner.step) * planner.step;
}

function pxToDuration(px) {
  return Math.round((px / timelineWidth()) * timelineRange().duration / planner.step) * planner.step;
}

function minutesToPx(minutes) {
  const range = timelineRange();
  return ((minutes - range.start) / range.duration) * timelineWidth();
}

function durationToPx(minutes) {
  return (minutes / timelineRange().duration) * timelineWidth();
}

function applyTimelineGrid() {
  document.documentElement.style.setProperty("--hour-width", `${durationToPx(60)}px`);
  document.documentElement.style.setProperty("--step-width", `${durationToPx(planner.step)}px`);
}

function clampShift(shift) {
  const range = timelineRange();
  shift.start = Math.max(range.start, Math.min(range.end - planner.step, shift.start));
  shift.end = Math.max(shift.start + planner.step, Math.min(range.end, shift.end));
  shift.breaks = Array.isArray(shift.breaks) ? shift.breaks : [];
  shift.breaks.forEach((breakItem) => clampBreak(shift, breakItem));
}

function shiftLabel(shift) {
  return `${minutesToTime(shift.start)}-${minutesToTime(shift.end)} (${formatDuration(workingMinutes(shift))})`;
}

function makeDefaultBreak(shift) {
  const duration = Math.min(DEFAULT_BREAK_DURATION, Math.max(planner.step, shift.end - shift.start - planner.step));
  const rawStart = shift.start + Math.round(((shift.end - shift.start - duration) / 2) / planner.step) * planner.step;
  return {
    id: uid(),
    start: Math.max(shift.start, Math.min(shift.end - duration, rawStart)),
    end: Math.max(shift.start + duration, Math.min(shift.end, rawStart + duration))
  };
}

function clampBreak(shift, breakItem) {
  breakItem.start = Math.max(shift.start, Math.min(shift.end - planner.step, breakItem.start));
  breakItem.end = Math.max(breakItem.start + planner.step, Math.min(shift.end, breakItem.end));
}

function isOnBreak(shift, minute) {
  return (shift.breaks || []).some((breakItem) => breakItem.start <= minute && breakItem.end > minute);
}

function workingMinutes(shift) {
  const breakMinutes = (shift.breaks || []).reduce((sum, breakItem) => sum + Math.max(0, breakItem.end - breakItem.start), 0);
  return Math.max(0, shift.end - shift.start - breakMinutes);
}

function breakMinutes(shift) {
  return (shift.breaks || []).reduce((sum, breakItem) => sum + Math.max(0, breakItem.end - breakItem.start), 0);
}

function personCategory(person) {
  return String(person.category || person.role || "Sem cargo").trim() || "Sem cargo";
}

function cleanCategoryName(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function categoryExists(name) {
  const clean = cleanCategoryName(name).toLowerCase();
  return planner.categories.some((category) => category.toLowerCase() === clean);
}

function usedCategories() {
  return new Set(planner.employees.map(personCategory));
}

function normalizeSettings(settings = {}) {
  const next = { ...DEFAULT_SETTINGS, ...settings };
  next.businessStart = next.businessStart || DEFAULT_SETTINGS.businessStart;
  next.businessEnd = next.businessEnd || DEFAULT_SETTINGS.businessEnd;
  next.defaultDuration = Math.max(0.25, Math.min(24, Number(next.defaultDuration) || DEFAULT_SETTINGS.defaultDuration));
  next.minCoverage = Math.max(1, Math.min(20, Number(next.minCoverage) || DEFAULT_SETTINGS.minCoverage));
  next.companyName = String(next.companyName || "").trim();
  next.notes = String(next.notes || "");
  return next;
}

function normalizeShift(shift, step, range = timelineRange()) {
  const rawStart = Number(shift.start);
  const rawEnd = Number(shift.end);
  const hasBreakList = Array.isArray(shift.breaks);
  const start = Math.max(range.start, Math.min(range.end - step, Number.isFinite(rawStart) ? rawStart : range.start));
  const fallbackEnd = start + DEFAULT_SHIFT_DURATION;
  const end = Math.max(start + step, Math.min(range.end, Number.isFinite(rawEnd) ? rawEnd : fallbackEnd));
  const normalized = {
    ...shift,
    id: shift.id || uid(),
    start,
    end,
    breaks: hasBreakList ? shift.breaks.map((breakItem) => ({
      ...breakItem,
      id: breakItem.id || uid(),
      start: Number(breakItem.start),
      end: Number(breakItem.end)
    })) : []
  };
  normalized.breaks.forEach((breakItem) => clampBreak(normalized, breakItem));
  if (!hasBreakList && !normalized.breaks.length && shiftNeedsBreak(normalized.end - normalized.start)) {
    normalized.breaks.push(makeDefaultBreak(normalized));
  }
  return normalized;
}

function normalizePlanner(value) {
  const next = value?.employees ? value : planner;
  next.step = Number(next.step) || 15;
  next.settings = normalizeSettings(next.settings);
  const range = timelineRangeFromSettings(next.settings);
  const categories = Array.isArray(next.categories) ? next.categories : CATEGORIES;
  next.employees = next.employees.map((person) => ({
    ...person,
    id: person.id || uid(),
    category: personCategory(person),
    phone: person.phone || "",
    email: person.email || "",
    code: person.code || "",
    notes: person.notes || "",
    shifts: Array.isArray(person.shifts)
      ? person.shifts.map((shift) => normalizeShift(shift, next.step, range))
      : []
  }));
  next.categories = [...new Set([
    ...categories.map(cleanCategoryName).filter(Boolean),
    ...next.employees.map(personCategory)
  ])];
  return next;
}

function groupedEmployees() {
  const groups = new Map();
  planner.employees.forEach((person) => {
    const category = personCategory(person);
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(person);
  });
  return [...groups.entries()];
}

function categoryCoverage(people) {
  const slots = [];
  const range = timelineRange();
  for (let minute = range.start; minute < range.end; minute += planner.step) {
    const active = people.filter((person) => {
      return person.shifts.some((shift) => shift.start <= minute && shift.end > minute && !isOnBreak(shift, minute));
    }).length;
    slots.push(active);
  }
  return slots;
}

function countCriticalGaps(coverage) {
  const minimum = Number(planner.settings.minCoverage) || 1;
  const criticalSlots = coverage.map((active) => active < minimum);
  return criticalSlots.reduce((count, isGap, index) => {
    return isGap && !criticalSlots[index - 1] ? count + 1 : count;
  }, 0);
}

function renderHourScale() {
  hourScale.innerHTML = "";
  const range = timelineRange();
  const shouldShowEnd = (range.end - range.start) % 60 !== 0;
  const lastRegularLabel = shouldShowEnd ? range.end - 60 : range.end;

  for (let minute = range.start; minute <= lastRegularLabel; minute += 60) {
    const item = document.createElement("span");
    item.textContent = minutesToTime(minute);
    item.style.left = `${minutesToPx(minute)}px`;
    hourScale.appendChild(item);
  }

  if (shouldShowEnd) {
    const item = document.createElement("span");
    item.textContent = minutesToTime(range.end);
    item.style.left = `${minutesToPx(range.end)}px`;
    item.className = "end-label";
    hourScale.appendChild(item);
  }
}

function renderRows() {
  rows.innerHTML = "";

  if (!planner.employees.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Adicione funcionarios para montar a escala.";
    rows.appendChild(empty);
    return;
  }

  groupedEmployees().forEach(([category, people]) => {
    rows.appendChild(renderCategoryRow(category, people));

    people.forEach((person) => {
      const row = employeeTemplate.content.firstElementChild.cloneNode(true);
      const color = row.querySelector(".person-color");
      const name = row.querySelector(".person-text strong");
      const categoryLabel = row.querySelector(".person-text span");
      const timeline = row.querySelector(".timeline");

      color.style.backgroundColor = person.color;
      name.textContent = person.name;
      categoryLabel.textContent = personCategory(person);
      row.title = [
        person.code ? `Matricula: ${person.code}` : "",
        person.phone ? `Telefone: ${person.phone}` : "",
        person.email ? `E-mail: ${person.email}` : "",
        person.notes ? `Obs.: ${person.notes}` : ""
      ].filter(Boolean).join("\n");
      timeline.dataset.employeeId = person.id;

      const rowMenu = row.querySelector(".row-menu");
      const rowMenuToggle = row.querySelector(".row-menu-toggle");
      const closeRowMenu = () => rowMenu.classList.remove("open");

      rowMenuToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        closeRowMenus(rowMenu);
        rowMenu.classList.toggle("open");
      });
      row.querySelector(".edit-person").addEventListener("click", () => {
        closeRowMenu();
        editEmployee(person.id);
      });
      row.querySelector(".move-person-up").disabled = !canMoveEmployee(person.id, -1);
      row.querySelector(".move-person-down").disabled = !canMoveEmployee(person.id, 1);
      row.querySelector(".move-person-up").addEventListener("click", () => {
        closeRowMenu();
        moveEmployee(person.id, -1);
      });
      row.querySelector(".move-person-down").addEventListener("click", () => {
        closeRowMenu();
        moveEmployee(person.id, 1);
      });
      row.querySelector(".add-shift").addEventListener("click", () => {
        closeRowMenu();
        addShift(person.id);
      });
      row.querySelector(".remove-person").addEventListener("click", () => {
        closeRowMenu();
        openDeleteEmployeeDialog(person.id);
      });
      timeline.addEventListener("dblclick", (event) => addShiftAt(person.id, event));

      person.shifts.forEach((shift) => {
        timeline.appendChild(renderShift(person, shift));
      });

      rows.appendChild(row);
    });
  });
}

function renderCategoryRow(category, people) {
  const row = document.createElement("section");
  const meta = document.createElement("div");
  const name = document.createElement("strong");
  const details = document.createElement("span");
  const coverageLine = document.createElement("div");
  const coverage = categoryCoverage(people);
  const plannedMinutes = people.reduce((sum, person) => {
    return sum + person.shifts.reduce((personSum, shift) => personSum + workingMinutes(shift), 0);
  }, 0);
  const gaps = countCriticalGaps(coverage);

  row.className = "category-row";
  meta.className = "category-meta";
  coverageLine.className = "category-coverage";
  name.textContent = category;
  details.textContent = `${people.length} pessoa(s), ${formatDuration(plannedMinutes)}, ${gaps} lacuna(s)`;

  coverage.forEach((active, index) => {
    if (active > 0 && coverage[index - 1] > 0) return;
    if (active === 0 && coverage[index - 1] === 0) return;

    let endIndex = index + 1;
    while (endIndex < coverage.length && (coverage[endIndex] > 0) === (active > 0)) {
      endIndex += 1;
    }

    const block = document.createElement("div");
    block.className = active > 0 ? "coverage-block" : "coverage-block gap";
    block.style.left = `${durationToPx(index * planner.step)}px`;
    block.style.width = `${durationToPx((endIndex - index) * planner.step)}px`;
    block.title = active > 0 ? `${active} pessoa(s)` : "Sem cobertura";
    coverageLine.appendChild(block);
  });

  meta.append(name, details);
  row.append(meta, coverageLine);
  return row;
}

function closeRowMenus(except = null) {
  document.querySelectorAll(".row-menu.open").forEach((menu) => {
    if (menu !== except) menu.classList.remove("open");
  });
}

function renderShift(person, shift) {
  const block = document.createElement("div");
  const startLabel = document.createElement("div");
  const endLabel = document.createElement("div");
  const workLabel = document.createElement("div");
  const actions = document.createElement("div");
  const editButton = document.createElement("button");
  const removeButton = document.createElement("button");
  const left = document.createElement("div");
  const right = document.createElement("div");
  const breakTotal = breakMinutes(shift);
  const worked = workingMinutes(shift);

  block.className = "shift";
  block.dataset.employeeId = person.id;
  block.dataset.shiftId = shift.id;
  block.style.left = `${minutesToPx(shift.start)}px`;
  block.style.width = `${durationToPx(shift.end - shift.start)}px`;
  block.style.backgroundColor = person.color;
  block.title = shiftLabel(shift);

  startLabel.className = "shift-edge-label start";
  startLabel.dataset.role = "shift-start";
  startLabel.textContent = minutesToTime(shift.start);
  endLabel.className = "shift-edge-label end";
  endLabel.dataset.role = "shift-end";
  endLabel.textContent = minutesToTime(shift.end);
  workLabel.className = "shift-work-label";
  workLabel.dataset.role = "shift-work";
  workLabel.textContent = breakTotal
    ? `${formatDuration(breakTotal)}+${formatDuration(worked)}`
    : formatDuration(worked);
  actions.className = "shift-actions";
  editButton.className = "shift-action edit-shift";
  editButton.type = "button";
  editButton.textContent = "E";
  editButton.title = "Editar jornada";
  removeButton.className = "shift-action remove-shift";
  removeButton.type = "button";
  removeButton.textContent = "x";
  removeButton.title = "Remover jornada";
  left.className = "handle left";
  right.className = "handle right";

  shift.breaks.forEach((breakItem) => {
    block.appendChild(renderBreak(shift, breakItem));
  });

  block.addEventListener("pointerdown", (event) => startDrag(event, "move"));
  left.addEventListener("pointerdown", (event) => startDrag(event, "resize-left"));
  right.addEventListener("pointerdown", (event) => startDrag(event, "resize-right"));
  editButton.addEventListener("pointerdown", (event) => event.stopPropagation());
  removeButton.addEventListener("pointerdown", (event) => event.stopPropagation());
  editButton.addEventListener("click", (event) => {
    event.stopPropagation();
    openShiftDialog(person.id, shift.start, shift.id);
  });
  removeButton.addEventListener("click", (event) => {
    event.stopPropagation();
    openDeleteShiftDialog(person.id, shift.id);
  });
  block.addEventListener("dblclick", (event) => {
    event.stopPropagation();
    if (event.shiftKey) {
      openDeleteShiftDialog(person.id, shift.id);
      return;
    }
    openShiftDialog(person.id, shift.start, shift.id);
  });

  actions.append(editButton, removeButton);
  block.append(left, startLabel, workLabel, endLabel, right, actions);
  return block;
}

function renderBreak(shift, breakItem) {
  const block = document.createElement("div");
  const left = document.createElement("div");
  const right = document.createElement("div");
  const label = document.createElement("div");
  const shiftDuration = Math.max(planner.step, shift.end - shift.start);

  block.className = "break";
  block.dataset.breakId = breakItem.id;
  block.style.left = `${((breakItem.start - shift.start) / shiftDuration) * 100}%`;
  block.style.width = `${((breakItem.end - breakItem.start) / shiftDuration) * 100}%`;
  block.title = `Almoco ${minutesToTime(breakItem.start)}-${minutesToTime(breakItem.end)}`;

  left.className = "break-handle left";
  right.className = "break-handle right";
  label.className = "break-label";
  label.dataset.role = "break-label";
  label.textContent = "Almoco";

  block.addEventListener("pointerdown", (event) => startDrag(event, "break-move"));
  left.addEventListener("pointerdown", (event) => startDrag(event, "break-left"));
  right.addEventListener("pointerdown", (event) => startDrag(event, "break-right"));
  block.addEventListener("dblclick", (event) => {
    event.stopPropagation();
    removeBreak(shift.id, breakItem.id);
  });

  block.append(left, label, right);
  return block;
}

function updateShiftElement(block, shift) {
  const breakTotal = breakMinutes(shift);
  const worked = workingMinutes(shift);
  block.style.left = `${minutesToPx(shift.start)}px`;
  block.style.width = `${durationToPx(shift.end - shift.start)}px`;
  block.title = shiftLabel(shift);
  block.querySelector('[data-role="shift-start"]').textContent = minutesToTime(shift.start);
  block.querySelector('[data-role="shift-end"]').textContent = minutesToTime(shift.end);
  block.querySelector('[data-role="shift-work"]').textContent = breakTotal
    ? `${formatDuration(breakTotal)}+${formatDuration(worked)}`
    : formatDuration(worked);

  block.querySelectorAll(".break").forEach((breakBlock) => {
    const breakItem = shift.breaks.find((item) => item.id === breakBlock.dataset.breakId);
    if (breakItem) updateBreakElement(breakBlock, shift, breakItem);
  });
}

function updateBreakElement(block, shift, breakItem) {
  const shiftDuration = Math.max(planner.step, shift.end - shift.start);
  block.style.left = `${((breakItem.start - shift.start) / shiftDuration) * 100}%`;
  block.style.width = `${((breakItem.end - breakItem.start) / shiftDuration) * 100}%`;
  block.title = `Almoco ${minutesToTime(breakItem.start)}-${minutesToTime(breakItem.end)}`;
}

function renderStats() {
  const plannedMinutes = planner.employees.reduce((sum, person) => {
    return sum + person.shifts.reduce((personSum, shift) => personSum + workingMinutes(shift), 0);
  }, 0);

  const coverages = groupedEmployees().map(([, people]) => categoryCoverage(people));
  const peak = Math.max(0, ...coverages.flat());
  const gaps = coverages.reduce((sum, coverage) => sum + countCriticalGaps(coverage), 0);

  const company = planner.settings.companyName ? `${planner.settings.companyName} - ` : "";
  summary.textContent = `${company}${planner.employees.length} funcionario(s), ${groupedEmployees().length} cargo(s), ${formatDuration(plannedMinutes)} planejadas`;
  totalHours.textContent = formatDuration(plannedMinutes);
  coverageNow.textContent = peak;
  gapCount.textContent = gaps;
}

function filteredDashboardPeople() {
  const role = dashboardRoleFilter.value;
  const employeeId = dashboardEmployeeFilter.value;
  return planner.employees.filter((person) => {
    if (role && personCategory(person) !== role) return false;
    if (employeeId && person.id !== employeeId) return false;
    return true;
  });
}

function peopleWorkingMinutes(people) {
  return people.reduce((sum, person) => {
    return sum + person.shifts.reduce((personSum, shift) => personSum + workingMinutes(shift), 0);
  }, 0);
}

function peopleBreakMinutes(people) {
  return people.reduce((sum, person) => {
    return sum + person.shifts.reduce((personSum, shift) => personSum + breakMinutes(shift), 0);
  }, 0);
}

function coverageForPeople(people) {
  const slots = [];
  const range = timelineRange();
  for (let minute = range.start; minute < range.end; minute += planner.step) {
    const active = people.filter((person) => {
      return person.shifts.some((shift) => shift.start <= minute && shift.end > minute && !isOnBreak(shift, minute));
    }).length;
    slots.push(active);
  }
  return slots;
}

function renderDashboardOptions() {
  const selectedRole = dashboardRoleFilter.value;
  const selectedEmployee = dashboardEmployeeFilter.value;
  dashboardRoleFilter.innerHTML = "";
  dashboardEmployeeFilter.innerHTML = "";

  const allRoles = document.createElement("option");
  allRoles.value = "";
  allRoles.textContent = "Todos os cargos";
  dashboardRoleFilter.appendChild(allRoles);

  planner.categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    dashboardRoleFilter.appendChild(option);
  });

  dashboardRoleFilter.value = planner.categories.includes(selectedRole) ? selectedRole : "";

  const allPeople = document.createElement("option");
  allPeople.value = "";
  allPeople.textContent = "Todos os funcionarios";
  dashboardEmployeeFilter.appendChild(allPeople);

  planner.employees
    .filter((person) => !dashboardRoleFilter.value || personCategory(person) === dashboardRoleFilter.value)
    .forEach((person) => {
      const option = document.createElement("option");
      option.value = person.id;
      option.textContent = person.name;
      dashboardEmployeeFilter.appendChild(option);
    });

  dashboardEmployeeFilter.value = planner.employees.some((person) => person.id === selectedEmployee)
    ? selectedEmployee
    : "";
}

function renderDashboardCards(metrics) {
  dashboardCards.innerHTML = "";
  [
    ["Funcionarios", metrics.people],
    ["Jornadas", metrics.shifts],
    ["Horas trabalhadas", formatDuration(metrics.worked)],
    ["Almoco total", formatDuration(metrics.breaks)],
    ["Pico de cobertura", metrics.peak],
    ["Lacunas", metrics.gaps],
    ["Sem jornada", metrics.withoutShifts],
    ["Media por pessoa", metrics.people ? formatDuration(metrics.worked / metrics.people) : "0h"]
  ].forEach(([label, value]) => {
    const card = document.createElement("div");
    const strong = document.createElement("strong");
    const span = document.createElement("span");
    card.className = "dashboard-card";
    strong.textContent = value;
    span.textContent = label;
    card.append(strong, span);
    dashboardCards.appendChild(card);
  });
}

function renderMetricBars(container, items) {
  container.innerHTML = "";
  const max = Math.max(1, ...items.map((item) => item.minutes));

  if (!items.length) {
    const empty = document.createElement("span");
    empty.textContent = "Sem dados para este filtro.";
    container.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const row = document.createElement("div");
    const name = document.createElement("span");
    const track = document.createElement("div");
    const fill = document.createElement("div");
    const value = document.createElement("div");
    row.className = "metric-bar";
    track.className = "metric-track";
    fill.className = "metric-fill";
    value.className = "metric-value";
    name.textContent = item.name;
    fill.style.width = `${Math.max(2, (item.minutes / max) * 100)}%`;
    fill.style.backgroundColor = item.color || "var(--brand)";
    value.textContent = formatDuration(item.minutes);
    track.appendChild(fill);
    row.append(name, track, value);
    container.appendChild(row);
  });
}

function renderDashboardInsights(people, metrics, roleItems) {
  dashboardInsights.innerHTML = "";
  const insights = [];
  const range = timelineRange();
  const minimum = Number(planner.settings.minCoverage) || 1;

  if (!people.length) {
    insights.push("Nenhum funcionario encontrado com os filtros atuais.");
  }

  const withoutShifts = people.filter((person) => !person.shifts.length);
  if (withoutShifts.length) {
    insights.push(`${withoutShifts.length} funcionario(s) estao cadastrados sem jornada.`);
  }

  if (metrics.gaps > 0) {
    insights.push(`Existem ${metrics.gaps} lacuna(s) abaixo da cobertura minima de ${minimum} pessoa(s).`);
  } else if (people.length) {
    insights.push("Nao ha lacunas de cobertura no filtro atual.");
  }

  if (metrics.peak > minimum + 1) {
    insights.push(`O pico de cobertura chega a ${metrics.peak} pessoa(s), vale revisar possivel excesso em algum periodo.`);
  }

  if (metrics.breaks > 0) {
    insights.push(`${formatDuration(metrics.breaks)} do planejamento esta reservado para almoco.`);
  }

  const longestRole = [...roleItems].sort((a, b) => b.minutes - a.minutes)[0];
  if (longestRole?.minutes > 0) {
    insights.push(`${longestRole.name} concentra ${formatDuration(longestRole.minutes)} trabalhadas no filtro atual.`);
  }

  if (range.duration < 8 * 60) {
    insights.push("O horario de funcionamento configurado tem menos de 8h; confira se a janela da timeline esta correta.");
  }

  insights.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    dashboardInsights.appendChild(item);
  });
}

function renderDashboard() {
  renderDashboardOptions();
  const people = filteredDashboardPeople();
  const coverage = coverageForPeople(people);
  const worked = peopleWorkingMinutes(people);
  const breaks = peopleBreakMinutes(people);
  const metrics = {
    people: people.length,
    shifts: people.reduce((sum, person) => sum + person.shifts.length, 0),
    worked,
    breaks,
    peak: Math.max(0, ...coverage),
    gaps: people.length ? countCriticalGaps(coverage) : 0,
    withoutShifts: people.filter((person) => !person.shifts.length).length
  };

  const roleItems = groupedEmployees()
    .map(([category, groupedPeople]) => {
      const filteredPeople = groupedPeople.filter((person) => people.includes(person));
      return { name: category, minutes: peopleWorkingMinutes(filteredPeople) };
    })
    .filter((item) => item.minutes > 0);

  const employeeItems = people
    .map((person) => ({ name: person.name, minutes: peopleWorkingMinutes([person]), color: person.color }))
    .filter((item) => item.minutes > 0);

  renderDashboardCards(metrics);
  renderMetricBars(dashboardRoleBars, roleItems);
  renderMetricBars(dashboardEmployeeBars, employeeItems);
  renderDashboardInsights(people, metrics, roleItems);
}

function openDashboardDialog() {
  renderDashboard();
  dashboardDialog.showModal();
}

function closeDashboardDialog() {
  dashboardDialog.close();
}

function renderCategories() {
  const used = usedCategories();
  categoryOptions.innerHTML = "";
  categoryChips.innerHTML = "";

  planner.categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    categoryOptions.appendChild(option);

    const chip = document.createElement("span");
    const label = document.createElement("span");
    const remove = document.createElement("button");
    chip.className = "category-chip";
    label.textContent = category;
    remove.type = "button";
    remove.textContent = "x";
    remove.title = used.has(category) ? "Cargo em uso" : "Remover cargo";
    remove.disabled = used.has(category);
    remove.addEventListener("click", () => removeCategory(category));
    chip.append(label, remove);
    categoryChips.appendChild(chip);
  });
}

function render() {
  applySettingsToUi();
  planner.employees.forEach((person) => person.shifts.forEach(clampShift));
  applyTimelineGrid();
  renderCategories();
  renderHourScale();
  renderRows();
  renderStats();
  if (dashboardDialog.open) renderDashboard();
  stepButtons.forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.step) === planner.step);
  });
}

function resetEmployeeForm() {
  editingEmployeeId = null;
  nameInput.value = "";
  categoryInput.value = "";
  colorInput.value = COLORS[planner.employees.length % COLORS.length];
  phoneInput.value = "";
  emailInput.value = "";
  employeeCodeInput.value = "";
  notesInput.value = "";
  employeeDialogTitle.textContent = "Novo funcionario";
  saveEmployeeBtn.textContent = "Salvar funcionario";
}

function applySettingsToUi() {
  criticalStart.value = planner.settings.businessStart;
  criticalEnd.value = planner.settings.businessEnd;
}

function openSettingsDialog() {
  companyNameInput.value = planner.settings.companyName;
  businessStartInput.value = planner.settings.businessStart;
  businessEndInput.value = planner.settings.businessEnd;
  defaultDurationInput.value = durationMinutesToHours(settingsDurationMinutes());
  minCoverageInput.value = planner.settings.minCoverage;
  companyNotesInput.value = planner.settings.notes;
  settingsDialog.showModal();
  companyNameInput.focus();
}

function closeSettingsDialog() {
  settingsDialog.close();
}

function saveSettingsForm() {
  planner.settings = normalizeSettings({
    companyName: companyNameInput.value,
    businessStart: businessStartInput.value,
    businessEnd: businessEndInput.value,
    defaultDuration: defaultDurationInput.value,
    minCoverage: minCoverageInput.value,
    notes: companyNotesInput.value
  });
  save();
  settingsDialog.close();
  render();
}

function openEmployeeDialog(employeeId = null) {
  resetEmployeeForm();
  if (employeeId) {
    const person = planner.employees.find((item) => item.id === employeeId);
    if (!person) return;
    editingEmployeeId = person.id;
    nameInput.value = person.name;
    categoryInput.value = personCategory(person);
    colorInput.value = person.color;
    phoneInput.value = person.phone || "";
    emailInput.value = person.email || "";
    employeeCodeInput.value = person.code || "";
    notesInput.value = person.notes || "";
    employeeDialogTitle.textContent = "Editar funcionario";
  }
  employeeDialog.showModal();
  nameInput.focus();
}

function closeEmployeeDialog() {
  employeeDialog.close();
  resetEmployeeForm();
}

function saveEmployeeForm() {
  const index = planner.employees.length;
  const name = nameInput.value.trim() || `Funcionario ${index + 1}`;
  const category = cleanCategoryName(categoryInput.value) || planner.categories[index % planner.categories.length] || CATEGORIES[0];
  const color = colorInput.value || COLORS[index % COLORS.length];
  const details = {
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    code: employeeCodeInput.value.trim(),
    notes: notesInput.value.trim()
  };

  if (!categoryExists(category)) planner.categories.push(category);

  if (editingEmployeeId) {
    const person = planner.employees.find((item) => item.id === editingEmployeeId);
    if (person) {
      person.name = name;
      person.category = category;
      person.color = color;
      person.phone = details.phone;
      person.email = details.email;
      person.code = details.code;
      person.notes = details.notes;
    }
  } else {
    planner.employees.push(employee(name, category, color, [], details));
  }

  save();
  employeeDialog.close();
  resetEmployeeForm();
  render();
}

function addCategory() {
  const category = cleanCategoryName(newCategoryInput.value);
  if (!category || categoryExists(category)) return;
  planner.categories.push(category);
  newCategoryInput.value = "";
  categoryInput.value = category;
  save();
  render();
}

function openCategoryDialog() {
  renderCategories();
  categoryDialog.showModal();
  newCategoryInput.focus();
}

function closeCategoryDialog() {
  categoryDialog.close();
  newCategoryInput.value = "";
}

function renderShiftEmployeeOptions(selectedEmployeeId = "") {
  shiftEmployeeInput.innerHTML = "";

  if (!planner.employees.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Cadastre um funcionario primeiro";
    shiftEmployeeInput.appendChild(option);
    return;
  }

  planner.employees.forEach((person) => {
    const option = document.createElement("option");
    option.value = person.id;
    option.textContent = `${person.name} - ${personCategory(person)}`;
    shiftEmployeeInput.appendChild(option);
  });

  shiftEmployeeInput.value = selectedEmployeeId || planner.employees[0].id;
}

function openShiftDialog(employeeId = "", start = timelineRange().start, shiftId = null) {
  renderShiftEmployeeOptions(employeeId);
  const range = timelineRange();
  const { person, shift } = shiftId ? findShift(employeeId, shiftId) : { person: null, shift: null };
  editingShift = shift ? { employeeId: person.id, shiftId: shift.id } : null;
  const safeStart = shift
    ? shift.start
    : Math.max(range.start, Math.min(range.end - planner.step, start));
  const duration = shift
    ? shift.end - shift.start
    : Math.min(settingsDurationMinutes(), Math.max(planner.step, range.end - safeStart));
  const firstBreak = shift?.breaks?.[0];
  shiftDialogTitle.textContent = shift ? "Editar jornada" : "Nova jornada";
  saveShiftBtn.textContent = shift ? "Salvar alteracoes" : "Salvar jornada";
  shiftEmployeeInput.disabled = Boolean(shift);
  shiftStartInput.value = minutesToTime(safeStart);
  shiftHoursInput.value = durationMinutesToHours(duration);
  shiftHasBreakInput.checked = Boolean(firstBreak) || (!shift && shiftNeedsBreak(duration));
  breakDurationInput.value = durationMinutesToHours(firstBreak ? firstBreak.end - firstBreak.start : DEFAULT_BREAK_DURATION);
  breakStartInput.value = minutesToTime(firstBreak
    ? firstBreak.start
    : safeStart + Math.max(planner.step, Math.round((duration - DEFAULT_BREAK_DURATION) / 2 / planner.step) * planner.step));
  updateBreakFields();
  shiftDialog.showModal();
  if (planner.employees.length) shiftEmployeeInput.focus();
}

function closeShiftDialog() {
  editingShift = null;
  shiftEmployeeInput.disabled = false;
  shiftDialog.close();
}

function updateBreakFields() {
  breakStartInput.disabled = !shiftHasBreakInput.checked;
  breakDurationInput.disabled = !shiftHasBreakInput.checked;
}

function updateBreakSuggestion() {
  if (editingShift) {
    updateBreakFields();
    return;
  }
  const duration = parseDurationInput(shiftHoursInput, settingsDurationMinutes());
  shiftHasBreakInput.checked = shiftNeedsBreak(duration);
  updateBreakFields();
}

function saveShiftForm() {
  const currentEmployeeId = editingShift?.employeeId || shiftEmployeeInput.value;
  const person = planner.employees.find((item) => item.id === currentEmployeeId);
  if (!person) return;

  const start = timeToMinutes(shiftStartInput.value);
  const duration = parseDurationInput(shiftHoursInput, settingsDurationMinutes());
  const shift = makeShift(start, duration);
  shift.breaks = [];

  if (shiftHasBreakInput.checked && shift.end - shift.start >= planner.step * 2) {
    const breakDuration = parseDurationInput(breakDurationInput, DEFAULT_BREAK_DURATION);
    const breakStart = timeToMinutes(breakStartInput.value);
    shift.breaks.push(makeBreak(breakStart, breakDuration));
    clampBreak(shift, shift.breaks[0]);
  }

  clampShift(shift);
  if (editingShift) {
    const index = person.shifts.findIndex((item) => item.id === editingShift.shiftId);
    if (index >= 0) {
      shift.id = editingShift.shiftId;
      person.shifts[index] = shift;
    }
  } else {
    person.shifts.push(shift);
  }
  save();
  editingShift = null;
  shiftEmployeeInput.disabled = false;
  shiftDialog.close();
  render();
}

function removeCategory(category) {
  if (usedCategories().has(category)) return;
  planner.categories = planner.categories.filter((item) => item !== category);
  if (categoryInput.value === category) categoryInput.value = "";
  save();
  render();
}

function editEmployee(employeeId) {
  openEmployeeDialog(employeeId);
}

function openDeleteEmployeeDialog(employeeId) {
  const person = planner.employees.find((item) => item.id === employeeId);
  if (!person) return;
  pendingDeleteEmployeeId = employeeId;
  deleteEmployeeMessage.textContent = `Remover a linha de ${person.name}? As jornadas deste funcionario tambem serao apagadas.`;
  deleteEmployeeDialog.showModal();
}

function closeDeleteEmployeeDialog() {
  pendingDeleteEmployeeId = null;
  deleteEmployeeDialog.close();
}

function removeEmployee(employeeId) {
  planner.employees = planner.employees.filter((person) => person.id !== employeeId);
  if (editingEmployeeId === employeeId) resetEmployeeForm();
  if (pendingDeleteEmployeeId === employeeId) pendingDeleteEmployeeId = null;
  save();
  render();
}

function confirmDeleteEmployee() {
  if (!pendingDeleteEmployeeId) return;
  const employeeId = pendingDeleteEmployeeId;
  deleteEmployeeDialog.close();
  removeEmployee(employeeId);
}

function employeeNeighborIndex(employeeId, direction) {
  const index = planner.employees.findIndex((person) => person.id === employeeId);
  if (index < 0) return -1;
  const category = personCategory(planner.employees[index]);

  for (let nextIndex = index + direction; nextIndex >= 0 && nextIndex < planner.employees.length; nextIndex += direction) {
    if (personCategory(planner.employees[nextIndex]) === category) return nextIndex;
  }

  return -1;
}

function canMoveEmployee(employeeId, direction) {
  return employeeNeighborIndex(employeeId, direction) >= 0;
}

function moveEmployee(employeeId, direction) {
  const index = planner.employees.findIndex((person) => person.id === employeeId);
  const nextIndex = employeeNeighborIndex(employeeId, direction);
  if (index < 0 || nextIndex < 0) return;
  [planner.employees[index], planner.employees[nextIndex]] = [planner.employees[nextIndex], planner.employees[index]];
  save();
  render();
}

function findShift(employeeId, shiftId) {
  const person = planner.employees.find((item) => item.id === employeeId);
  const shift = person?.shifts.find((item) => item.id === shiftId);
  return { person, shift };
}

function findBreak(shiftId, breakId) {
  for (const person of planner.employees) {
    const shift = person.shifts.find((item) => item.id === shiftId);
    const breakItem = shift?.breaks?.find((item) => item.id === breakId);
    if (shift && breakItem) return { person, shift, breakItem };
  }
  return { person: null, shift: null, breakItem: null };
}

function addShift(employeeId) {
  openShiftDialog(employeeId);
}

function addShiftAt(employeeId, event) {
  const person = planner.employees.find((item) => item.id === employeeId);
  if (!person) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const range = timelineRange();
  const start = Math.max(range.start, Math.min(range.end - planner.step, pxToMinutes(event.clientX - rect.left)));
  openShiftDialog(employeeId, start);
}

function removeShift(employeeId, shiftId) {
  const person = planner.employees.find((item) => item.id === employeeId);
  if (!person) return;
  person.shifts = person.shifts.filter((shift) => shift.id !== shiftId);
  save();
  render();
}

function openDeleteShiftDialog(employeeId, shiftId) {
  const { person, shift } = findShift(employeeId, shiftId);
  if (!person || !shift) return;
  pendingDeleteShift = { employeeId, shiftId };
  deleteShiftMessage.textContent = `Remover a jornada de ${person.name} das ${minutesToTime(shift.start)} ate ${minutesToTime(shift.end)}?`;
  deleteShiftDialog.showModal();
}

function closeDeleteShiftDialog() {
  pendingDeleteShift = null;
  deleteShiftDialog.close();
}

function confirmDeleteShift() {
  if (!pendingDeleteShift) return;
  const { employeeId, shiftId } = pendingDeleteShift;
  pendingDeleteShift = null;
  deleteShiftDialog.close();
  removeShift(employeeId, shiftId);
}

function toggleBreak(employeeId, shiftId) {
  const { shift } = findShift(employeeId, shiftId);
  if (!shift) return;
  shift.breaks = Array.isArray(shift.breaks) ? shift.breaks : [];
  if (shift.breaks.length) {
    shift.breaks = [];
  } else if (shift.end - shift.start >= planner.step * 2) {
    shift.breaks.push(makeDefaultBreak(shift));
  }
  save();
  render();
}

function removeBreak(shiftId, breakId) {
  const { shift } = findBreak(shiftId, breakId);
  if (!shift) return;
  shift.breaks = shift.breaks.filter((breakItem) => breakItem.id !== breakId);
  save();
  render();
}

function startDrag(event, mode) {
  event.stopPropagation();
  const block = event.currentTarget.closest(".shift");
  const breakBlock = event.currentTarget.closest(".break");
  const { shift } = findShift(block.dataset.employeeId, block.dataset.shiftId);
  if (!shift) return;
  const breakItem = breakBlock
    ? shift.breaks.find((item) => item.id === breakBlock.dataset.breakId)
    : null;

  event.currentTarget.setPointerCapture(event.pointerId);
  dragState = {
    mode,
    shift,
    breakItem,
    block,
    breakBlock,
    startX: event.clientX,
    originalStart: shift.start,
    originalEnd: shift.end,
    originalBreakStart: breakItem?.start,
    originalBreakEnd: breakItem?.end
  };
}

function updateDrag(event) {
  if (!dragState) return;
  const delta = pxToDuration(event.clientX - dragState.startX);

  if (dragState.mode === "move") {
    const duration = dragState.originalEnd - dragState.originalStart;
    const range = timelineRange();
    dragState.shift.start = Math.max(range.start, Math.min(range.end - duration, dragState.originalStart + delta));
    dragState.shift.end = dragState.shift.start + duration;
  }

  if (dragState.mode === "resize-left") {
    dragState.shift.start = Math.min(dragState.originalEnd - planner.step, dragState.originalStart + delta);
  }

  if (dragState.mode === "resize-right") {
    dragState.shift.end = Math.max(dragState.originalStart + planner.step, dragState.originalEnd + delta);
  }

  if (dragState.mode === "break-move" && dragState.breakItem) {
    const duration = dragState.originalBreakEnd - dragState.originalBreakStart;
    dragState.breakItem.start = Math.max(
      dragState.shift.start,
      Math.min(dragState.shift.end - duration, dragState.originalBreakStart + delta)
    );
    dragState.breakItem.end = dragState.breakItem.start + duration;
  }

  if (dragState.mode === "break-left" && dragState.breakItem) {
    dragState.breakItem.start = Math.min(
      dragState.originalBreakEnd - planner.step,
      dragState.originalBreakStart + delta
    );
  }

  if (dragState.mode === "break-right" && dragState.breakItem) {
    dragState.breakItem.end = Math.max(
      dragState.originalBreakStart + planner.step,
      dragState.originalBreakEnd + delta
    );
  }

  clampShift(dragState.shift);
  if (dragState.breakItem) clampBreak(dragState.shift, dragState.breakItem);
  updateShiftElement(dragState.block, dragState.shift);
}

function endDrag() {
  if (!dragState) return;
  dragState = null;
  save();
  render();
}

function exportPlanner() {
  const data = {
    exportedAt: new Date().toISOString(),
    step: planner.step,
    settings: planner.settings,
    categories: planner.categories,
    employees: planner.employees.map((person) => ({
      name: person.name,
      category: personCategory(person),
      color: person.color,
      phone: person.phone || "",
      email: person.email || "",
      code: person.code || "",
      notes: person.notes || "",
      shifts: person.shifts.map((shift) => ({
        start: minutesToTime(shift.start),
        end: minutesToTime(shift.end),
        breaks: (shift.breaks || []).map((breakItem) => ({
          start: minutesToTime(breakItem.start),
          end: minutesToTime(breakItem.end)
        }))
      }))
    }))
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `escala-turnos-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function clearPlanner() {
  if (!confirm("Limpar toda a escala salva?")) return;
  planner.employees = [];
  resetEmployeeForm();
  save();
  render();
}

openEmployeeModalBtn.addEventListener("click", () => openEmployeeDialog());
openShiftModalBtn.addEventListener("click", () => openShiftDialog());
openDashboardBtn.addEventListener("click", openDashboardDialog);
openCategoryModalBtn.addEventListener("click", openCategoryDialog);
openSettingsBtn.addEventListener("click", openSettingsDialog);
employeeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveEmployeeForm();
});
closeEmployeeDialogBtn.addEventListener("click", closeEmployeeDialog);
cancelEmployeeBtn.addEventListener("click", closeEmployeeDialog);
settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveSettingsForm();
});
closeSettingsDialogBtn.addEventListener("click", closeSettingsDialog);
cancelSettingsBtn.addEventListener("click", closeSettingsDialog);
categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addCategory();
});
closeCategoryDialogBtn.addEventListener("click", closeCategoryDialog);
cancelCategoryBtn.addEventListener("click", closeCategoryDialog);
shiftForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveShiftForm();
});
closeShiftDialogBtn.addEventListener("click", closeShiftDialog);
cancelShiftBtn.addEventListener("click", closeShiftDialog);
shiftHasBreakInput.addEventListener("change", updateBreakFields);
shiftHoursInput.addEventListener("change", updateBreakSuggestion);
shiftHoursInput.addEventListener("input", updateBreakSuggestion);
closeDashboardDialogBtn.addEventListener("click", closeDashboardDialog);
cancelDashboardBtn.addEventListener("click", closeDashboardDialog);
dashboardRoleFilter.addEventListener("change", renderDashboard);
dashboardEmployeeFilter.addEventListener("change", renderDashboard);
closeDeleteEmployeeDialogBtn.addEventListener("click", closeDeleteEmployeeDialog);
cancelDeleteEmployeeBtn.addEventListener("click", closeDeleteEmployeeDialog);
confirmDeleteEmployeeBtn.addEventListener("click", confirmDeleteEmployee);
closeDeleteShiftDialogBtn.addEventListener("click", closeDeleteShiftDialog);
cancelDeleteShiftBtn.addEventListener("click", closeDeleteShiftDialog);
confirmDeleteShiftBtn.addEventListener("click", confirmDeleteShift);
newCategoryInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  addCategory();
});
exportBtn.addEventListener("click", exportPlanner);
clearBtn.addEventListener("click", clearPlanner);
document.addEventListener("click", () => closeRowMenus());
criticalStart.addEventListener("change", () => {
  planner.settings.businessStart = criticalStart.value;
  save();
  render();
});
criticalEnd.addEventListener("change", () => {
  planner.settings.businessEnd = criticalEnd.value;
  save();
  render();
});
window.addEventListener("pointermove", updateDrag);
window.addEventListener("pointerup", endDrag);
window.addEventListener("resize", render);

stepButtons.forEach((button) => {
  button.addEventListener("click", () => {
    planner.step = Number(button.dataset.step);
    save();
    render();
  });
});

storageGet((saved) => {
  planner = normalizePlanner(saved);
  resetEmployeeForm();
  render();
});
