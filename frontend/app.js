const $ = id => document.getElementById(id);
let tasks = [], filter = 'all';
async function api(url = '', options = {}) {
  const response = await fetch('/api/tasks' + url, {headers: {'Content-Type': 'application/json'}, ...options});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}
function error(message = '') { $('error').textContent = message; $('error').hidden = !message; }
function render() {
  const completed = tasks.filter(t => t.completed).length;
  $('total').textContent = tasks.length; $('pending').textContent = tasks.length - completed; $('completed').textContent = completed;
  const visible = tasks.filter(t => filter === 'all' || (filter === 'completed' ? t.completed : !t.completed));
  $('tasks').replaceChildren(); $('empty').hidden = visible.length > 0;
  $('empty').textContent = tasks.length ? 'No tasks in this filter.' : 'No tasks yet. Add your first task!';
  for (const task of visible) {
    const li = document.createElement('li'); if (task.completed) li.className = 'done';
    const label = document.createElement('label'), check = document.createElement('input'), text = document.createElement('span');
    check.type = 'checkbox'; check.checked = task.completed; text.textContent = task.title;
    check.addEventListener('change', async () => { check.disabled = true; try { error(); await api('/' + task.id, {method: 'PATCH', body: JSON.stringify({completed: check.checked})}); await load(); } catch (e) { error(e.message); check.checked = task.completed; } finally { check.disabled = false; } });
    label.append(check, text);
    const del = document.createElement('button'); del.className = 'delete'; del.textContent = 'Delete'; del.setAttribute('aria-label', 'Delete ' + task.title);
    del.onclick = async () => { del.disabled = true; try { error(); await api('/' + task.id, {method: 'DELETE'}); await load(); } catch (e) { error(e.message); } finally { del.disabled = false; } };
    li.append(label, del); $('tasks').append(li);
  }
}
async function load() { tasks = await api(); render(); }
$('task-form').addEventListener('submit', async e => { e.preventDefault(); const input = $('title'), button = e.currentTarget.querySelector('button'); if (!input.value.trim()) return; button.disabled = true; try { error(); await api('', {method: 'POST', body: JSON.stringify({title: input.value})}); input.value = ''; filter = 'all'; updateFilters(); await load(); } catch (e) { error(e.message); } finally { button.disabled = false; input.focus(); } });
function updateFilters() { document.querySelectorAll('[data-filter]').forEach(b => { const active = b.dataset.filter === filter; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); }); }
document.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => { filter = b.dataset.filter; updateFilters(); render(); });
load().catch(e => error(e.message));
