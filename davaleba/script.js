const THEME_KEY = "todo_theme_v1";
const NOTES_KEY = "todo_notes_v1";

const themeBtn = document.getElementById("themeBtn");
const themeGlyph = document.getElementById("themeGlyph");
const overlay = document.getElementById("overlay");
const addBtn = document.getElementById("addBtn");
const cancelBtn = document.getElementById("cancelBtn");
const applyBtn = document.getElementById("applyBtn");
const noteInput = document.getElementById("noteInput");
const notesList = document.getElementById("notesList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");

let notes = JSON.parse(localStorage.getItem(NOTES_KEY)) || [];

function applyTheme(mode){
  document.body.classList.toggle("dark", mode === "dark");
  themeGlyph.textContent = mode === "dark" ? "☼" : "☾";
  localStorage.setItem(THEME_KEY, mode);
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

themeBtn.addEventListener("click", () => {
  const isDark = document.body.classList.contains("dark");
  applyTheme(isDark ? "light" : "dark");
});

function openModal(){
  overlay.classList.remove("isHidden");
  noteInput.value = "";
  noteInput.focus();
}

function closeModal(){
  overlay.classList.add("isHidden");
}

addBtn.addEventListener("click", openModal);
cancelBtn.addEventListener("click", closeModal);

overlay.addEventListener("click", e => {
  if(e.target === overlay) closeModal();
});

function renderRow(note){
  const li = document.createElement("li");
  li.className = "noteRow";

  const box = document.createElement("div");
  box.className = "chk" + (note.done ? " isChecked" : "");

  const text = document.createElement("div");
  text.className = "noteText" + (note.done ? " done" : "");
  text.textContent = note.text;

  box.addEventListener("click", () => {
    note.done = !note.done;
    saveAndRender();
  });

  li.append(box, text);
  return li;
}

function visibleNotes(allNotes, q, filterMode){
  const query = q.trim().toLowerCase();
  return allNotes.filter(n => {
    const matchSearch = query === "" || n.text.toLowerCase().includes(query);
    const matchFilter =
      filterMode === "all" ? true :
      filterMode === "complete" ? n.done :
      filterMode === "incomplete" ? !n.done :
      true;
    return matchSearch && matchFilter;
  });
}

function saveAndRender(){
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  render();
}

function render(){
  notesList.innerHTML = "";
  const shown = visibleNotes(notes, searchInput.value, filterSelect.value);

  emptyState.style.display = shown.length === 0 ? "flex" : "none";

  shown.forEach(note => {
    notesList.appendChild(renderRow(note));
  });
}

applyBtn.addEventListener("click", () => {
  const text = noteInput.value.trim();
  if(!text) return;

  notes.push({
    id: Date.now(),
    text,
    done: false
  });

  closeModal();
  saveAndRender();
});

searchInput.addEventListener("input", render);
filterSelect.addEventListener("change", render);

render();
