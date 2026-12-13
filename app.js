const initialStudents = [
  { id: 1, name: "نگار احمدی" },
  { id: 2, name: "آرین محمدی" },
  { id: 3, name: "هستی رضایی" },
  { id: 4, name: "پارسا کریمی" },
  { id: 5, name: "رها موسوی" }
];

const STORAGE_KEY = "hamrah-madreseh-v1";
let state = loadState();
let selectedDate = new Date().toISOString().slice(0, 10);

const $ = (id) => document.getElementById(id);
const persian = (value) => new Intl.NumberFormat("fa-IR").format(value);

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : { students: initialStudents, attendance: {} };
  } catch {
    return { students: initialStudents, attendance: {} };
  }
}
function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  $("saveMessage").textContent = "ذخیره شد؛ اطلاعات روی همین مرورگر باقی می‌ماند.";
}
function dayRecord() {
  if (!state.attendance[selectedDate]) state.attendance[selectedDate] = {};
  return state.attendance[selectedDate];
}
function statusOf(id) { return dayRecord()[id] || "pending"; }
function render() {
  const query = $("searchInput").value.trim();
  const visible = state.students.filter(s => s.name.includes(query));
  $("studentRows").innerHTML = visible.map(student => {
    const status = statusOf(student.id);
    const initial = student.name.trim().charAt(0);
    return `<tr>
      <td><div class="name-cell"><span class="avatar">${escapeHTML(initial)}</span>${escapeHTML(student.name)}</div></td>
      <td><div class="status-group">
        <button class="status-btn ${status === "present" ? "selected present" : ""}" data-id="${student.id}" data-status="present" type="button">حاضر</button>
        <button class="status-btn ${status === "absent" ? "selected absent" : ""}" data-id="${student.id}" data-status="absent" type="button">غایب</button>
        <button class="delete-btn" data-delete="${student.id}" type="button" aria-label="حذف ${escapeHTML(student.name)}" title="حذف دانش‌آموز">×</button>
      </div></td>
    </tr>`;
  }).join("");
  $("emptyState").hidden = visible.length !== 0;
  updateStats();
}
function updateStats() {
  const statuses = state.students.map(s => statusOf(s.id));
  $("totalCount").textContent = persian(state.students.length);
  $("presentCount").textContent = persian(statuses.filter(s => s === "present").length);
  $("absentCount").textContent = persian(statuses.filter(s => s === "absent").length);
  $("pendingCount").textContent = persian(statuses.filter(s => s === "pending").length);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}

$("studentRows").addEventListener("click", event => {
  const statusButton = event.target.closest("[data-status]");
  const deleteButton = event.target.closest("[data-delete]");
  if (statusButton) {
    dayRecord()[statusButton.dataset.id] = statusButton.dataset.status;
    persist(); render();
  }
  if (deleteButton) {
    const id = Number(deleteButton.dataset.delete);
    state.students = state.students.filter(s => s.id !== id);
    Object.values(state.attendance).forEach(day => delete day[id]);
    persist(); render();
  }
});
$("addStudentForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("studentName").value.trim();
  if (!name) return;
  if (state.students.some(s => s.name === name)) {
    $("saveMessage").textContent = "این نام از قبل در فهرست وجود دارد.";
    return;
  }
  state.students.push({ id: Date.now(), name });
  $("studentName").value = "";
  persist(); render();
});
$("searchInput").addEventListener("input", render);
$("attendanceDate").addEventListener("change", event => {
  selectedDate = event.target.value || new Date().toISOString().slice(0, 10);
  render();
});
$("allPresentBtn").addEventListener("click", () => {
  state.students.forEach(s => dayRecord()[s.id] = "present");
  persist(); render();
});
$("clearBtn").addEventListener("click", () => {
  state.attendance[selectedDate] = {};
  persist(); render();
});
$("saveBtn").addEventListener("click", () => {
  persist();
  $("saveMessage").textContent = "وضعیت حضور و غیاب این تاریخ ذخیره شد.";
});
$("attendanceDate").value = selectedDate;
$("todayLabel").textContent = new Intl.DateTimeFormat("fa-IR", { dateStyle: "full" }).format(new Date());
render();
