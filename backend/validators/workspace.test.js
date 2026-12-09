import assert from 'node:assert/strict';
import test from 'node:test';
import { taskInput } from './workspace.js';

test('normalizes task assignee identity alongside task data', () => {
  assert.deepEqual(taskInput({
    title: 'Review the onboarding flow',
    project: 'Incolab',
    projectId: 'project-id',
    assigneeId: 'developer-id',
    status: 'todo',
    priority: 'High'
  }), {
    title: 'Review the onboarding flow',
    description: '',
    project: 'Incolab',
    projectId: 'project-id',
    priority: 'High',
    status: 'todo',
    assignee: '',
    assigneeId: 'developer-id',
    due: ''
  });
});

test('rejects invalid task assignee and due-date input', () => {
  assert.throws(() => taskInput({ title: 'Task', assigneeId: 'x'.repeat(81) }), /Assignee ID must be at most 80/);
  assert.throws(() => taskInput({ title: 'Task', due: 'tomorrow' }), /YYYY-MM-DD/);
});
