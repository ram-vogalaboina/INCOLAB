import test from 'node:test';
import assert from 'node:assert/strict';
import { developerProfileInput } from './developer-profile.js';

test('normalizes developer profile fields and deduplicates skills', () => {
  assert.deepEqual(developerProfileInput({
    role: '  Product engineer ',
    bio: '  Building useful tools. ',
    skills: ['React', ' react ', 'Node.js', ''],
    availability: 'limited'
  }), {
    role: 'Product engineer',
    bio: 'Building useful tools.',
    skills: ['React', 'Node.js'],
    availability: 'limited'
  });
});

test('rejects invalid availability, oversized profiles, and non-list skills', () => {
  assert.throws(() => developerProfileInput({ availability: 'always' }), /valid availability/);
  assert.throws(() => developerProfileInput({ bio: 'x'.repeat(501) }), /at most 500/);
  assert.throws(() => developerProfileInput({ skills: 'React' }), /list of up to 20/);
  assert.throws(() => developerProfileInput({ skills: Array(21).fill('React') }), /list of up to 20/);
});

test('accepts secure portfolio links and rejects unsafe or unrelated GitHub links', () => {
  assert.deepEqual(developerProfileInput({
    githubUrl: 'https://github.com/incolab-dev',
    portfolioUrl: 'https://portfolio.example.dev/work'
  }), {
    githubUrl: 'https://github.com/incolab-dev',
    portfolioUrl: 'https://portfolio.example.dev/work'
  });
  assert.throws(() => developerProfileInput({ githubUrl: 'https://example.com/profile' }), /GitHub profile must be/);
  assert.throws(() => developerProfileInput({ portfolioUrl: 'javascript:alert(1)' }), /Portfolio must be/);
});
