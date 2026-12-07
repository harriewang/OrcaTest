import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addTask, loadTasks, removeTask, toggleTask } from './todo.js';

const storage = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  },
});

test('adds, toggles and removes a task, persisting each change', () => {
  const initial = loadTasks();
  assert.deepEqual(initial, []);

  const added = addTask(initial, '  Buy milk  ');
  const [{ id }] = added;
  assert.equal(typeof id, 'string');
  assert.deepEqual(initial, []);
  assert.deepEqual(added, [{ id, title: 'Buy milk', completed: false }]);
  assert.deepEqual(loadTasks(), added);

  const completed = toggleTask(added, id);
  assert.equal(added[0].completed, false);
  assert.equal(completed[0].completed, true);
  assert.deepEqual(loadTasks(), completed);
  assert.deepEqual(toggleTask(completed, id), added);
  assert.deepEqual(loadTasks(), added);

  assert.deepEqual(removeTask(added, id), []);
  assert.deepEqual(loadTasks(), []);
});

test('ignores blank titles and unknown IDs without writing', () => {
  storage.clear();
  const tasks = [];
  assert.equal(addTask(tasks, ' \t '), tasks);
  assert.equal(toggleTask(tasks, 'missing'), tasks);
  assert.equal(removeTask(tasks, 'missing'), tasks);
  assert.equal(storage.size, 0);
});

test('returns an empty array for invalid stored data', () => {
  for (const value of ['{', 'null', '{}', '[null]', '[{"id":"1","title":"Task","completed":0}]']) {
    storage.set('tasks', value);
    assert.deepEqual(loadTasks(), []);
  }
});
