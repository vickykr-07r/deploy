const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const db = process.env.TASK_DB || path.join(__dirname, 'tasks.json');
const frontend = path.join(__dirname, '../frontend');
const files = {'/': ['index.html', 'text/html'], '/style.css': ['style.css', 'text/css'], '/app.js': ['app.js', 'text/javascript']};
function readTasks() { return JSON.parse(fs.readFileSync(db, 'utf8')); }
function saveTasks(tasks) { fs.writeFileSync(db, JSON.stringify(tasks, null, 2)); }
if (!fs.existsSync(db)) saveTasks([]);
function json(res, status, data) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'});
  res.end(JSON.stringify(data));
}
async function body(req) {
  let data = '';
  for await (const chunk of req) data += chunk;
  return JSON.parse(data || '{}');
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost').pathname;
  try {
    if (req.method === 'GET' && files[url]) {
      const [file, type] = files[url];
      res.writeHead(200, {'Content-Type': type + '; charset=utf-8'});
      return res.end(fs.readFileSync(path.join(frontend, file)));
    }
    if (url === '/api/tasks' && req.method === 'GET') return json(res, 200, readTasks());
    if (url === '/api/tasks' && req.method === 'POST') {
      const {title} = await body(req);
      if (typeof title !== 'string' || !title.trim() || title.trim().length > 120) return json(res, 400, {error: 'Enter a task between 1 and 120 characters.'});
      const tasks = readTasks();
      const task = {id: randomUUID(), title: title.trim(), completed: false};
      tasks.unshift(task); saveTasks(tasks);
      return json(res, 201, task);
    }
    const match = url.match(/^\/api\/tasks\/([a-zA-Z0-9-]+)$/);
    if (match && ['PATCH', 'DELETE'].includes(req.method)) {
      const update = req.method === 'PATCH' ? await body(req) : null;
      const tasks = readTasks();
      const index = tasks.findIndex(task => task.id === match[1]);
      if (index === -1) return json(res, 404, {error: 'Task not found.'});
      if (req.method === 'DELETE') { tasks.splice(index, 1); saveTasks(tasks); return json(res, 200, {message: 'Deleted'}); }
      if (typeof update.completed !== 'boolean') return json(res, 400, {error: 'Invalid completion status.'});
      tasks[index].completed = update.completed; saveTasks(tasks);
      return json(res, 200, tasks[index]);
    }
    return json(res, 404, {error: 'Not found.'});
  } catch (error) {
    return json(res, error instanceof SyntaxError ? 400 : 500, {error: error instanceof SyntaxError ? 'Invalid JSON.' : 'Server error.'});
  }
});
const port = process.env.PORT || 5000;
server.listen(port, '127.0.0.1', () => console.log(`Task Manager: http://localhost:${port}`));
