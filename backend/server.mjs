import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import workspaceRoutes from './routes/workspace.js';
import { requireAuth } from './middleware/auth.js';

const required = ['APP_URL', 'MONGODB_URI', 'SESSION_SECRET', 'TOKEN_ENCRYPTION_KEY'];
for (const key of required) if (!process.env[key]) throw new Error(`Missing required environment setting: ${key}`);
if (!/^[\da-f]{64}$/i.test(process.env.TOKEN_ENCRYPTION_KEY)) throw new Error('TOKEN_ENCRYPTION_KEY must contain exactly 64 hexadecimal characters.');
if (/^0{64}$/i.test(process.env.TOKEN_ENCRYPTION_KEY)) throw new Error('Generate a unique TOKEN_ENCRYPTION_KEY with npm run keygen.');
if (process.env.SESSION_SECRET.length < 32 || process.env.SESSION_SECRET.startsWith('change-me')) throw new Error('Set a unique SESSION_SECRET of at least 32 characters.');
const appUrl = new URL(process.env.APP_URL);
if (appUrl.protocol !== 'https:' && appUrl.hostname !== 'localhost' && appUrl.hostname !== '127.0.0.1') throw new Error('APP_URL must use HTTPS outside localhost.');
const app = express();
const key = Buffer.from(process.env.TOKEN_ENCRYPTION_KEY, 'hex');
const apiVersion = '2022-11-28';
const baseDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(baseDir, '..');

const repositorySchema = new mongoose.Schema({ githubId: Number, name: String, fullName: String, description: String, htmlUrl: String, language: String, stars: Number, forks: Number, lastCommitAt: Date, projectName: { type: String, default: '' } }, { _id: false });
const accountSchema = new mongoose.Schema({ ownerId: { type: String, unique: true, index: true }, githubId: Number, login: String, name: String, avatarUrl: String, bio: String, followers: Number, following: Number, publicRepos: Number, contributions: { year: Number, commits: Number, pullRequests: Number, issues: Number, reviews: Number, repositories: Number, total: Number }, token: { type: String, required: true }, refreshToken: String, expiresAt: Date, refreshExpiresAt: Date, syncedAt: Date, repositories: [repositorySchema] }, { timestamps: true });
const Account = mongoose.model('GitHubAccount', accountSchema);

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(['/api/auth/register', '/api/auth/profile'], express.json({ limit: '1mb' }));
app.use(express.json({ limit: '20kb' }));
app.use(session({ name: 'incolab.sid', secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI, collectionName: 'sessions' }), cookie: { httpOnly: true, secure: appUrl.protocol === 'https:', sameSite: 'lax', maxAge: 1000 * 60 * 60 * 24 * 14 } }));
app.use((req, res, next) => { res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin'); next(); });
app.use('/api/auth', authRoutes);
app.get('/api/session',(req,res)=>res.json({csrf:csrf(req),authenticated:isAuthenticated(req)}));
app.get('/healthz', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' });
});
app.use('/api', workspaceRoutes);
app.use('/api/github', requireAuth);

function owner(req) { return req.session.ownerId; }
function isAuthenticated(req) { return Boolean(req.session.userId && req.session.ownerId); }
function csrf(req) { if (!req.session.csrf) req.session.csrf = crypto.randomBytes(32).toString('base64url'); return req.session.csrf; }
function encrypt(value) { const iv = crypto.randomBytes(12); const cipher = crypto.createCipheriv('aes-256-gcm', key, iv); const data = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]); return [iv.toString('base64url'), cipher.getAuthTag().toString('base64url'), data.toString('base64url')].join('.'); }
function decrypt(value) { const [iv, tag, data] = value.split('.'); const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64url')); decipher.setAuthTag(Buffer.from(tag, 'base64url')); return Buffer.concat([decipher.update(Buffer.from(data, 'base64url')), decipher.final()]).toString('utf8'); }
function requireCsrf(req, res, next) { const expected = Buffer.from(req.session.csrf || ''); const supplied = Buffer.from(req.get('X-CSRF-Token') || ''); if (!expected.length || expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return res.status(403).json({ error: 'Refresh the page and try again.' }); next(); }
app.get('/login', (req, res) => {
  if (isAuthenticated(req)) return res.redirect('/');
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(path.join(rootDir, 'login.html'));
});
app.get(['/','/index.html'], (req, res) => {
  if (!isAuthenticated(req)) return res.redirect('/login');
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(path.join(rootDir, 'index.html'));
});
function publicAccount(a) { return { login: a.login, name: a.name, avatarUrl: a.avatarUrl, bio: a.bio, followers: a.followers, following: a.following, publicRepos: a.publicRepos, contributions: a.contributions || null }; }
function publicRepos(a) { return a.repositories.map(r => ({ githubId: r.githubId, name: r.name, fullName: r.fullName, description: r.description, htmlUrl: r.htmlUrl, language: r.language, stars: r.stars, forks: r.forks, lastCommitAt: r.lastCommitAt, projectName: r.projectName || '' })); }
function jsonAccount(a) { return { connected: true, profile: publicAccount(a), repositories: publicRepos(a), syncedAt: a.syncedAt, csrf: null }; }
function pkceChallenge(verifier) { return crypto.createHash('sha256').update(verifier).digest('base64url'); }

async function githubFetch(url, token, options = {}) {
  const response = await fetch(url, { ...options, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': apiVersion, ...(options.headers || {}) } });
  if (!response.ok) { const error = new Error(response.status === 401 ? 'GitHub authorization expired. Reconnect your account.' : `GitHub API request failed (${response.status}).`); error.status = response.status === 401 ? 401 : 502; throw error; }
  return response.json();
}
async function accessToken(account) {
  if (account.expiresAt && account.expiresAt.getTime() > Date.now() + 60_000) return decrypt(account.token);
  if (!account.refreshToken) throw Object.assign(new Error('GitHub authorization expired. Reconnect your account.'), { status: 401 });
  const refresh = decrypt(account.refreshToken);
  const response = await fetch('https://github.com/login/oauth/access_token', { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, grant_type: 'refresh_token', refresh_token: refresh }) });
  const data = await response.json();
  if (!response.ok || data.error || !data.access_token) throw Object.assign(new Error('Could not refresh GitHub authorization. Disconnect and reconnect your account.'), { status: 401 });
  account.token = encrypt(data.access_token);
  account.refreshToken = data.refresh_token ? encrypt(data.refresh_token) : account.refreshToken;
  account.expiresAt = new Date(Date.now() + (data.expires_in || 28800) * 1000);
  account.refreshExpiresAt = data.refresh_token_expires_in ? new Date(Date.now() + data.refresh_token_expires_in * 1000) : account.refreshExpiresAt;
  await account.save();
  return data.access_token;
}
async function mapLimit(items, limit, fn) { const out = new Array(items.length); let cursor = 0; await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => { while (cursor < items.length) { const i = cursor++; out[i] = await fn(items[i]); } })); return out; }
async function contributionSummary(login, token) {
  const year = new Date().getUTCFullYear();
  const from = new Date(Date.UTC(year, 0, 1)).toISOString();
  const to = new Date().toISOString();
  const response = await githubFetch('https://api.github.com/graphql', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions totalRepositoryContributions}}}',
      variables: { login, from, to }
    })
  });
  if (response.errors?.length) throw Object.assign(new Error('GitHub could not load contribution totals. Check the OAuth permissions and try syncing again.'), { status: 502 });
  const summary = response.data?.user?.contributionsCollection;
  if (!summary) throw Object.assign(new Error('GitHub did not return contribution totals for this account.'), { status: 502 });
  return {
    year,
    commits: summary.totalCommitContributions || 0,
    pullRequests: summary.totalPullRequestContributions || 0,
    issues: summary.totalIssueContributions || 0,
    reviews: summary.totalPullRequestReviewContributions || 0,
    repositories: summary.totalRepositoryContributions || 0,
    total: (summary.totalCommitContributions || 0) +
      (summary.totalPullRequestContributions || 0) +
      (summary.totalIssueContributions || 0) +
      (summary.totalPullRequestReviewContributions || 0) +
      (summary.totalRepositoryContributions || 0)
  };
}
async function syncAccount(account) {
  const token = await accessToken(account);
  const [user, rawRepos, contributions] = await Promise.all([
    githubFetch('https://api.github.com/user', token),
    githubFetch(`https://api.github.com/users/${encodeURIComponent(account.login)}/repos?type=owner&sort=pushed&direction=desc&per_page=100&page=1`, token),
    contributionSummary(account.login, token)
  ]);
  const publicRepos = rawRepos.filter(repo => !repo.private);
  const linkedProjects = new Map(account.repositories.map(repo => [String(repo.githubId), repo.projectName || '']));
  const repos = await mapLimit(publicRepos, 6, async repo => {
    let lastCommitAt = repo.pushed_at ? new Date(repo.pushed_at) : null;
    try { const commits = await githubFetch(`https://api.github.com/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/commits?per_page=1`, token); lastCommitAt = commits[0]?.commit?.committer?.date || commits[0]?.commit?.author?.date || lastCommitAt; } catch { /* Keep pushed_at as a useful fallback for empty or inaccessible repositories. */ }
    return { githubId: repo.id, name: repo.name, fullName: repo.full_name, description: repo.description || '', htmlUrl: repo.html_url, language: repo.language || '', stars: repo.stargazers_count || 0, forks: repo.forks_count || 0, lastCommitAt, projectName: linkedProjects.get(String(repo.id)) || '' };
  });
  account.githubId = user.id; account.login = user.login; account.name = user.name || user.login; account.avatarUrl = user.avatar_url; account.bio = user.bio || ''; account.followers = user.followers || 0; account.following = user.following || 0; account.publicRepos = user.public_repos || 0; account.contributions = contributions; account.repositories = repos; account.syncedAt = new Date(); await account.save();
  return account;
}
function oauthError(req, res, message) { req.session.oauthError = message; res.redirect('/?github=error'); }

app.get('/auth/github', (req, res) => {
  if (!isAuthenticated(req)) return res.redirect('/login');
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET || /^your_/i.test(process.env.GITHUB_CLIENT_ID) || /^your_/i.test(process.env.GITHUB_CLIENT_SECRET)) {
    return res.status(503).send('GitHub integration is not configured.');
  }
  const state = crypto.randomBytes(32).toString('base64url'); const verifier = crypto.randomBytes(32).toString('base64url');
  req.session.oauthState = state; req.session.pkceVerifier = verifier;
  req.session.save(err => { if (err) return res.status(500).send('Could not start GitHub sign-in.'); const u = new URL('https://github.com/login/oauth/authorize'); u.search = new URLSearchParams({ client_id: process.env.GITHUB_CLIENT_ID, redirect_uri: new URL('/auth/github/callback', appUrl).toString(), scope: 'read:user offline_access', state, code_challenge: pkceChallenge(verifier), code_challenge_method: 'S256' }); res.redirect(u.toString()); });
});
app.get('/auth/github/callback', async (req, res) => {
  if (!isAuthenticated(req)) return res.redirect('/login');
  const { code, state, error } = req.query;
  if (error) return oauthError(req, res, 'GitHub sign-in was cancelled or denied.');
  const receivedState = Buffer.from(String(state || '')); const savedState = Buffer.from(req.session.oauthState || '');
  if (!code || !receivedState.length || !savedState.length || !req.session.pkceVerifier || receivedState.length !== savedState.length || !crypto.timingSafeEqual(receivedState, savedState)) return oauthError(req, res, 'GitHub sign-in could not be verified. Try again.');
  const ownerId = owner(req); const verifier = req.session.pkceVerifier;
  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code, redirect_uri: new URL('/auth/github/callback', appUrl).toString(), code_verifier: verifier }) });
    const data = await tokenResponse.json(); if (!tokenResponse.ok || data.error || !data.access_token) throw new Error('GitHub did not authorize this connection.');
    const user = await githubFetch('https://api.github.com/user', data.access_token);
    const account = await Account.findOneAndUpdate({ ownerId }, { ownerId, githubId: user.id, login: user.login, name: user.name || user.login, avatarUrl: user.avatar_url, bio: user.bio || '', followers: user.followers || 0, following: user.following || 0, publicRepos: user.public_repos || 0, token: encrypt(data.access_token), refreshToken: data.refresh_token ? encrypt(data.refresh_token) : undefined, expiresAt: data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : null, refreshExpiresAt: data.refresh_token_expires_in ? new Date(Date.now() + data.refresh_token_expires_in * 1000) : null }, { upsert: true, new: true, setDefaultsOnInsert: true });
    req.session.oauthState = null; req.session.pkceVerifier = null; req.session.oauthError = null;
    await syncAccount(account); res.redirect('/?github=connected');
  } catch (e) { console.error('GitHub OAuth callback failed:', e.message); oauthError(req, res, 'GitHub connection failed. Please try again.'); }
});
app.get('/api/github/status', async (req, res, next) => { try { const a = req.session.ownerId && await Account.findOne({ ownerId: req.session.ownerId }); res.json(a ? { ...jsonAccount(a), csrf: csrf(req) } : { connected: false, csrf: csrf(req) }); } catch (e) { next(e); } });
app.get('/api/github/profile', async (req, res, next) => { try { const a = req.session.ownerId && await Account.findOne({ ownerId: req.session.ownerId }); if (!a) return res.status(404).json({ error: 'Connect GitHub first.' }); res.json({ profile: publicAccount(a) }); } catch (e) { next(e); } });
app.get('/api/github/repos', async (req, res, next) => { try { const a = req.session.ownerId && await Account.findOne({ ownerId: req.session.ownerId }); if (!a) return res.status(404).json({ error: 'Connect GitHub first.' }); res.json({ repositories: publicRepos(a), syncedAt: a.syncedAt }); } catch (e) { next(e); } });
app.get('/api/github/repos/:githubId/commits', async (req, res, next) => {
  try {
    const account = req.session.ownerId && await Account.findOne({ ownerId: req.session.ownerId });
    if (!account) return res.status(404).json({ error: 'Connect GitHub first.' });
    const repo = account.repositories.find(item => String(item.githubId) === req.params.githubId);
    if (!repo) return res.status(404).json({ error: 'That repository is no longer synced. Refresh repositories and try again.' });
    const [ownerName, repoName] = String(repo.fullName || '').split('/');
    if (!ownerName || !repoName) return res.status(400).json({ error: 'This repository has incomplete GitHub metadata. Sync repositories and try again.' });
    const token = await accessToken(account);
    const items = await githubFetch(`https://api.github.com/repos/${encodeURIComponent(ownerName)}/${encodeURIComponent(repoName)}/commits?per_page=12`, token);
    const commits = items.map(item => ({ sha: item.sha, message: String(item.commit?.message || 'Commit').split('\n')[0].slice(0, 240), author: item.commit?.author?.name || item.author?.login || 'Contributor', date: item.commit?.author?.date || item.commit?.committer?.date || null, url: item.html_url }));
    res.json({ repository: repo.fullName, commits });
  } catch (error) { next(error); }
});app.post('/api/github/sync', requireCsrf, async (req, res, next) => { try { const a = req.session.ownerId && await Account.findOne({ ownerId: req.session.ownerId }); if (!a) return res.status(404).json({ error: 'Connect GitHub first.' }); res.json(jsonAccount(await syncAccount(a))); } catch (e) { next(e); } });
app.post('/api/github/repos/:githubId/project', requireCsrf, async (req, res, next) => { try { const a = req.session.ownerId && await Account.findOne({ ownerId: req.session.ownerId }); if (!a) return res.status(404).json({ error: 'Connect GitHub first.' }); const repo = a.repositories.find(r => String(r.githubId) === req.params.githubId); if (!repo) return res.status(404).json({ error: 'That repository is no longer synced. Refresh repositories and try again.' }); const projectName = typeof req.body.projectName === 'string' ? req.body.projectName.trim() : ''; if (projectName.length > 80 || /[<>]/.test(projectName)) return res.status(400).json({ error: 'Choose a valid Incolab project name.' }); repo.projectName = projectName; await a.save(); res.json(jsonAccount(a)); } catch (e) { next(e); } });
app.post('/api/github/projects/rename', requireCsrf, async (req, res, next) => { try { const a = req.session.ownerId && await Account.findOne({ ownerId: req.session.ownerId }); if (!a) return res.status(404).json({ error: 'Connect GitHub first.' }); const oldName = typeof req.body.oldName === 'string' ? req.body.oldName.trim() : ''; const newName = typeof req.body.newName === 'string' ? req.body.newName.trim() : ''; if (!oldName || !newName || newName.length > 80 || /[<>]/.test(newName)) return res.status(400).json({ error: 'Choose a valid project name.' }); let updated = 0; a.repositories.forEach(repo => { if ((repo.projectName || '').toLowerCase() === oldName.toLowerCase()) { repo.projectName = newName; updated++; } }); if (updated) await a.save(); res.json({ updated }); } catch (e) { next(e); } });
app.post('/api/github/disconnect', requireCsrf, async (req, res, next) => {
  try {
    const account = await Account.findOne({ ownerId: req.session.ownerId });
    if (account) {
      try {
        const token = decrypt(account.token);
        await fetch(`https://api.github.com/applications/${encodeURIComponent(process.env.GITHUB_CLIENT_ID)}/grant`, {
          method: 'DELETE',
          headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Basic ${Buffer.from(`${process.env.GITHUB_CLIENT_ID}:${process.env.GITHUB_CLIENT_SECRET}`).toString('base64')}`,
            'X-GitHub-Api-Version': apiVersion,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ access_token: token })
        });
      } catch (error) {
        console.error('GitHub token revocation request failed:', error.message);
      }
      await Account.deleteOne({ _id: account._id });
    }
    res.json({ connected: false, csrf: req.session.csrf });
  } catch (error) {
    next(error);
  }
});

app.use(express.static(rootDir, { index: false, extensions: ['html'] }));
app.use((err, req, res, next) => { console.error('Request failed:', err.message); if (res.headersSent) return next(err); res.status(err.status || 500).json({ error: err.status ? err.message : 'The request could not be completed.' }); });

await mongoose.connect(process.env.MONGODB_URI);
const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => console.log(`Incolab listening at ${appUrl.origin}`));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async error => {
      if (error) console.error('HTTP server shutdown failed:', error.message);
      await mongoose.disconnect();
      process.exit(error ? 1 : 0);
    });
  });
}
