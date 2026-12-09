import test from 'node:test';
import assert from 'node:assert/strict';
import { projectPostInput } from './project-post.js';

test('normalizes achievement details, roles, and required skills', () => {
  const post = projectPostInput({
    projectId: ' project-1 ',
    achievement: '  Launched our beta  ',
    content: '  The first release is now available.  ',
    rolesNeeded: 'Frontend developer; UX designer',
    requiredSkills: 'React, UX, react'
  });

  assert.deepEqual(post, {
    projectId: 'project-1',
    achievement: 'Launched our beta',
    content: 'The first release is now available.',
    rolesNeeded: ['Frontend developer', 'UX designer'],
    requiredSkills: ['React', 'UX']
  });
});

test('requires a project, achievement, update, and at least one skill', () => {
  assert.throws(() => projectPostInput({}), /Project is required/);
  assert.throws(() => projectPostInput({
    projectId: 'p1',
    achievement: 'Milestone',
    content: 'An update',
    requiredSkills: ' , ; '
  }), /Required skills must include at least one item/);
});

test('rejects oversized fields and skill lists', () => {
  assert.throws(() => projectPostInput({
    projectId: 'p1',
    achievement: 'x'.repeat(141),
    content: 'Update',
    requiredSkills: 'React'
  }), /Achievement must be at most 140 characters/);
  assert.throws(() => projectPostInput({
    projectId: 'p1',
    achievement: 'Milestone',
    content: 'Update',
    requiredSkills: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M']
  }), /Required skills can contain at most 12 items/);
});
