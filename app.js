const STORAGE_KEY = 'notes_crud_v1';

const form = document.getElementById('form');
const list = document.getElementById('list');
const titleEl = document.getElementById('title');
const contentEl = document.getElementById('content');
const idEl = document.getElementById('id');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancel');

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch { return []; }
}

function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function resetForm() {
  form.reset();
  idEl.value = '';
  submitBtn.textContent = 'Create';
  cancelBtn.style.display = 'none';
  titleEl.focus();
}

function render() {
  const notes = loadNotes().sort((a, b) => new Date(b.updated) - new Date(a.updated));
  if (!notes.length) {
    list.innerHTML = '<div class="empty">No notes yet. Create the first one!</div>';
    return;
  }
  list.innerHTML = notes.map(note => `
    <article class="card" data-id="${note.id}">
      <div class="card-header">
        <div class="card-title">${escapeHtml(note.title)}</div>
        <div class="card-meta">Created: ${formatDate(note.created)} · Updated: ${formatDate(note.updated)}</div>
        <div class="content">${escapeHtml(note.content)}</div>
      </div>
      <div class="actions">
        <button class="btn-secondary" onclick="toggleContent('${note.id}')">Expand</button>
        <button class="btn-secondary" onclick="editNote('${note.id}')">Edit</button>
        <button class="btn-danger" onclick="deleteNote('${note.id}')">Delete</button>
      </div>
    </article>
  `).join('');
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const notes = loadNotes();
  const now = new Date().toISOString();
  const id = idEl.value;

  if (id) {
    const idx = notes.findIndex(n => n.id === id);
    if (idx !== -1) {
      notes[idx] = { ...notes[idx], title: titleEl.value.trim(), content: contentEl.value.trim(), updated: now };
    }
  } else {
    notes.push({ id: generateId(), title: titleEl.value.trim(), content: contentEl.value.trim(), created: now, updated: now });
  }

  saveNotes(notes);
  resetForm();
  render();
});

window.editNote = function(id) {
  const notes = loadNotes();
  const note = notes.find(n => n.id === id);
  if (!note) return;
  idEl.value = note.id;
  titleEl.value = note.title;
  contentEl.value = note.content;
  submitBtn.textContent = 'Save';
  cancelBtn.style.display = 'inline-block';
  titleEl.focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteNote = function(id) {
  if (!confirm('Delete this note?')) return;
  const notes = loadNotes().filter(n => n.id !== id);
  saveNotes(notes);
  render();
};

window.toggleContent = function(id) {
  const card = document.querySelector(`.card[data-id="${id}"]`);
  if (card) card.classList.toggle('expanded');
};

window.resetForm = resetForm;

render();