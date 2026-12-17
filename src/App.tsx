/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

const STORAGE_KEY = 'tasks-release-v12';

const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Finalize release v12 changelog and migration notes',
    completed: false,
  },
  {
    id: 'task-2',
    title: 'Verify keyboard navigation and checkbox focus states',
    completed: true,
  },
  {
    id: 'task-3',
    title: 'Run end-to-end smoke suite before production cut',
    completed: false,
  },
  {
    id: 'task-4',
    title: 'Publish build artifacts and notify release channel',
    completed: false,
  },
];

function loadInitialTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is Task =>
            typeof item?.id === 'string' &&
            typeof item?.title === 'string' &&
            typeof item?.completed === 'boolean',
        );
      }
    }
  } catch {
    // Ignore storage read errors and fall back to default tasks
  }
  return INITIAL_TASKS;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadInitialTasks);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or access errors
    }
  }, [tasks]);

  const handleAddTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) {
      return;
    }

    const createdTask: Task = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmed,
      completed: false,
    };

    setTasks((prev) => [...prev, createdTask]);
    setNewTaskTitle('');
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const remainingCount = tasks.filter((task) => !task.completed).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-12 sm:px-8 sm:py-20 flex items-start justify-center">
      <main className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200/80 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.06)] p-8 sm:p-12">
        {/* Header */}
        <header className="mb-8">
          <h1 className="font-[Outfit] text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Tasks
          </h1>
          <p className="mt-1.5 text-sm font-medium text-[#4B5563]">
            Release v12
          </p>
        </header>

        {/* Add Task Form */}
        <form
          onSubmit={handleAddTask}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8"
        >
          <label htmlFor="new-task-input" className="sr-only">
            Add a new task
          </label>
          <input
            id="new-task-input"
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 min-w-0 h-12 px-4 rounded-xl border border-slate-200 bg-white text-[15px] text-slate-900 placeholder:text-[#4B5563]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]/25 focus:border-[#BE123C] transition-colors duration-150"
          />
          <button
            type="submit"
            className="h-12 px-6 rounded-xl bg-[#BE123C] hover:bg-[#9F1239] active:scale-[0.99] text-white text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] focus-visible:ring-offset-2"
          >
            Add
          </button>
        </form>

        {/* Task List */}
        <section aria-label="Task list">
          {tasks.length === 0 ? (
            <div className="py-12 text-center border-y border-slate-100">
              <p className="text-[15px] text-[#4B5563]">
                No tasks yet. Add one above to get started.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 border-t border-slate-100">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="group flex items-center gap-4 py-4 transition-colors duration-150"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={
                      task.completed
                        ? `Mark "${task.title}" as incomplete`
                        : `Mark "${task.title}" as complete`
                    }
                    onClick={() => handleToggleTask(task.id)}
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] focus-visible:ring-offset-2 ${
                      task.completed
                        ? 'bg-[#BE123C] border-[#BE123C] text-white'
                        : 'bg-white border-slate-300 hover:border-[#BE123C] text-transparent'
                    }`}
                  >
                    <Check
                      className={`w-3.5 h-3.5 stroke-[2.5] transition-opacity duration-150 ${
                        task.completed ? 'opacity-100' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <span
                    onClick={() => handleToggleTask(task.id)}
                    className={`flex-1 min-w-0 text-[15px] leading-relaxed cursor-pointer select-none transition-colors duration-150 break-words ${
                      task.completed
                        ? 'line-through text-[#4B5563]/65'
                        : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label={`Delete "${task.title}"`}
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-[#4B5563]/70 hover:text-[#BE123C] hover:bg-rose-50 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
          <p className="text-sm text-[#4B5563] tabular-nums">
            {remainingCount} {remainingCount === 1 ? 'task' : 'tasks'} left
          </p>
        </footer>
      </main>
    </div>
  );
}
