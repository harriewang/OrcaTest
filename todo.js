const STORAGE_KEY = 'tasks';

export function loadTasks() {
  try {
    const tasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(tasks) && tasks.every(task =>
      task && typeof task.id === 'string' &&
      typeof task.title === 'string' && typeof task.completed === 'boolean'
    )) {
      return tasks;
    }
  } catch {
    return [];
  }
  return [];
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  return tasks;
}

export function addTask(tasks, title) {
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  if (!trimmedTitle) return tasks;

  const task = { id: crypto.randomUUID(), title: trimmedTitle, completed: false };
  return saveTasks([...tasks, task]);
}

export function toggleTask(tasks, id) {
  const index = tasks.findIndex(task => task.id === id);
  if (index === -1) return tasks;

  const updated = [...tasks];
  updated[index] = { ...tasks[index], completed: !tasks[index].completed };
  return saveTasks(updated);
}

export function removeTask(tasks, id) {
  const updated = tasks.filter(task => task.id !== id);
  return updated.length === tasks.length ? tasks : saveTasks(updated);
}
