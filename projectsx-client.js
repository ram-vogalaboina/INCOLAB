(function () {
  'use strict';

  var api = window.incolabApi;
  var feed = document.getElementById('project-post-feed');
  var composer = document.getElementById('project-post-composer');
  var form = document.getElementById('project-post-form');
  var projectSelect = document.getElementById('project-post-project');
  var status = document.getElementById('project-post-status');
  var discoveryCount = document.getElementById('project-discovery-count');
  var discoveryClear = document.getElementById('project-discovery-clear');
  var discoveryFilterIds = [
    'project-discovery-search',
    'project-discovery-skill',
    'project-discovery-stack',
    'project-discovery-status',
    'project-discovery-role'
  ];
  var posts = [];

  if (!api || !feed || !composer || !form || !projectSelect) return;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function initials(name) {
    return String(name || '').trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join('') || 'IN';
  }

  function formatDate(value) {
    var date = new Date(value);
    return isNaN(date.getTime()) ? 'Recently' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function renderTags(values, className) {
    return (values || []).map(function (value) {
      return '<span class="' + className + '">' + escapeHtml(value) + '</span>';
    }).join('');
  }

  function renderInterest(interest, post) {
    var actions = interest.status === 'pending'
      ? '<div class="project-post-request-actions"><button type="button" data-post-interest-response="accepted" data-post-id="' +
        escapeHtml(post.id) + '" data-interest-id="' + escapeHtml(interest.id) + '">Accept</button><button type="button" data-post-interest-response="declined" data-post-id="' +
        escapeHtml(post.id) + '" data-interest-id="' + escapeHtml(interest.id) + '">Decline</button></div>'
      : '<span class="project-post-request-status">' + escapeHtml(interest.status) + '</span>';
    return '<div class="project-post-request"><div><b>' + escapeHtml(interest.developerName) + '</b><small>' +
      escapeHtml(interest.role) + ' · ' + escapeHtml(formatDate(interest.createdAt)) + '</small>' +
      (interest.note ? '<p>' + escapeHtml(interest.note) + '</p>' : '') + '</div>' + actions + '</div>';
  }

  function renderPost(post) {
    var image = /^data:image\/(?:jpeg|png|webp);base64,/i.test(post.profilePhoto || '')
      ? '<img class="project-post-avatar" src="' + escapeHtml(post.profilePhoto) + '" alt="">'
      : '<span class="project-post-avatar project-post-initials">' + escapeHtml(initials(post.authorName)) + '</span>';
    var ownerActions = post.isAuthor
      ? '<button type="button" class="project-post-delete" data-delete-project-post="' + escapeHtml(post.id) + '">Delete post</button>'
      : '';
    var joinAction = post.isAuthor
      ? '<span class="project-post-own-label">Your project update</span>'
      : post.isMember || post.interestStatus === 'accepted'
        ? '<button type="button" class="project-post-join" data-open-post-workspace="' + escapeHtml(post.projectId) + '">Open shared workspace</button>'
        : post.interestStatus === 'pending'
          ? '<button type="button" class="project-post-join" disabled>Request sent</button>'
          : '<button type="button" class="project-post-join" data-request-project-post="' + escapeHtml(post.id) + '">' +
            (post.interestStatus === 'declined' ? 'Request again' : 'Request to collaborate') + '</button>';
    var requests = post.isAuthor
      ? '<details class="project-post-requests"><summary>Collaboration requests <span>' + (post.interests || []).length +
        '</span></summary><div class="project-post-request-list">' +
        ((post.interests || []).length ? post.interests.map(function (interest) {
          return renderInterest(interest, post);
        }).join('') : '<p class="project-post-no-requests">No requests yet. Interested developers will appear here.</p>') +
        '</div></details>'
      : '';
    return '<article class="project-post-card" data-post-id="' + escapeHtml(post.id) + '">' +
      '<header class="project-post-author">' + image + '<div><b>' + escapeHtml(post.authorName) +
      '</b><small>' + escapeHtml(post.authorRole || 'Software developer') + ' · ' + escapeHtml(formatDate(post.createdAt)) +
      '</small></div>' + ownerActions + '</header>' +
      '<div class="project-post-project"><span>BUILDING</span><h3>' + escapeHtml(post.projectName) + '</h3>' +
      (post.projectDescription ? '<p>' + escapeHtml(post.projectDescription) + '</p>' : '') +
      (post.projectSkills ? '<div class="project-post-project-skills">' + renderTags(String(post.projectSkills).split(/[,;|]/).map(function (skill) {
        return skill.trim();
      }).filter(Boolean), 'project-post-project-skill') + '</div>' : '') + '</div>' +
      '<section class="project-post-achievement"><small>RECENT ACHIEVEMENT</small><h4>' + escapeHtml(post.achievement) +
      '</h4><p>' + escapeHtml(post.content) + '</p></section>' +
      '<section class="project-post-needs"><div><small>TEAM MEMBERS NEEDED</small><div class="project-post-role-list">' +
      (post.rolesNeeded && post.rolesNeeded.length ? renderTags(post.rolesNeeded, 'project-post-role') : '<span class="project-post-open">Open to collaborators</span>') +
      '</div></div><div><small>SKILLS NEEDED</small><div class="project-post-skill-list">' +
      renderTags(post.requiredSkills, 'project-post-skill') + '</div></div></section>' +
      '<footer class="project-post-footer"><span>' + (post.interests || []).filter(function (interest) {
        return interest.status === 'pending';
      }).length + ' collaboration requests</span>' + joinAction + '</footer>' + requests + '</article>';
  }

  function renderFeed() {
    var activeFilterCount = discoveryFilterIds.filter(function (id) {
      var filter = document.getElementById(id);
      return filter && filter.value.trim();
    }).length;
    if (discoveryClear) discoveryClear.hidden = activeFilterCount === 0;
    if (!posts.length) {
      if (discoveryCount) discoveryCount.textContent = '0 projects';
      feed.innerHTML = '<div class="projectsx-empty"><b>No project updates yet</b><span>Share your first achievement and tell the community which skills your team needs.</span></div>';
      return;
    }
    var query = (document.getElementById('project-discovery-search')?.value || '').trim().toLowerCase();
    var skill = (document.getElementById('project-discovery-skill')?.value || '').trim().toLowerCase();
    var stack = (document.getElementById('project-discovery-stack')?.value || '').trim().toLowerCase();
    var role = (document.getElementById('project-discovery-role')?.value || '').trim().toLowerCase();
    var projectStatus = (document.getElementById('project-discovery-status')?.value || '').toLowerCase();
    var visible = posts.filter(function (post) {
      var searchable = [post.projectName, post.authorName, post.achievement, post.content].join(' ').toLowerCase();
      var requiredSkills = (post.requiredSkills || []).join(' ').toLowerCase();
      var techStack = String(post.projectSkills || '').toLowerCase();
      var roles = (post.rolesNeeded || []).join(' ').toLowerCase();
      return (!query || searchable.includes(query)) &&
        (!skill || requiredSkills.includes(skill)) &&
        (!stack || techStack.includes(stack)) &&
        (!role || roles.includes(role)) &&
        (!projectStatus || String(post.projectStatus || '').toLowerCase() === projectStatus);
    });
    if (discoveryCount) {
      discoveryCount.textContent = 'Showing ' + visible.length + ' of ' + posts.length + ' projects' +
        (activeFilterCount ? ' · ' + activeFilterCount + (activeFilterCount === 1 ? ' filter active' : ' filters active') : '');
    }
    feed.innerHTML = visible.length
      ? visible.map(renderPost).join('')
      : '<div class="projectsx-empty"><b>No matching projects</b><span>Try changing or clearing one of your filters.</span></div>';
  }

  async function loadProjects() {
    var projects = await api.get('/projects');
    var owned = projects.filter(function (project) { return project.isOwner && !project.archived; });
    var selected = projectSelect.value;
    projectSelect.replaceChildren();
    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = owned.length ? 'Choose a project workspace' : 'Create a workspace project first';
    projectSelect.appendChild(placeholder);
    owned.forEach(function (project) {
      var option = document.createElement('option');
      option.value = project.id;
      option.textContent = project.name;
      projectSelect.appendChild(option);
    });
    if (owned.some(function (project) { return project.id === selected; })) projectSelect.value = selected;
    else if (owned.length) projectSelect.value = owned[0].id;
    return owned;
  }

  async function loadProjectFeed() {
    feed.innerHTML = '<p class="projectsx-empty">Loading project updates…</p>';
    try {
      await loadProjects();
      var result = await api.get('/project-posts');
      posts = result.posts || [];
      renderFeed();
    } catch (error) {
      feed.innerHTML = '<div class="projectsx-empty projectsx-error"><b>Could not load project updates</b><span>' +
        escapeHtml(error.message || 'Check your connection and try again.') +
        '</span><button type="button" id="project-post-retry">Try again</button></div>';
    }
  }

  function openComposer() {
    loadProjects().then(function (owned) {
      if (!owned.length) {
        var workspaceSection = document.querySelector('.project-workspaces-section');
        if (workspaceSection) workspaceSection.open = true;
        var createProject = document.getElementById('newproject-page');
        if (createProject) createProject.click();
        return;
      }
      composer.hidden = false;
      status.textContent = '';
      document.getElementById('project-post-achievement').focus();
    }).catch(function (error) {
      status.textContent = error.message || 'Could not load your projects.';
      composer.hidden = false;
    });
  }

  document.getElementById('project-post-toggle').addEventListener('click', openComposer);
  document.getElementById('project-post-cancel').addEventListener('click', function () {
    form.reset();
    status.textContent = '';
    composer.hidden = true;
  });
  document.getElementById('project-post-refresh').addEventListener('click', loadProjectFeed);
  discoveryFilterIds.forEach(function (id) {
    var filter = document.getElementById(id);
    if (filter) filter.addEventListener(filter.tagName === 'SELECT' ? 'change' : 'input', renderFeed);
  });
  if (discoveryClear) discoveryClear.addEventListener('click', function () {
    discoveryFilterIds.forEach(function (id) {
      var filter = document.getElementById(id);
      if (filter) filter.value = '';
    });
    renderFeed();
    var search = document.getElementById('project-discovery-search');
    if (search) search.focus();
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    var button = form.querySelector('[type="submit"]');
    button.disabled = true;
    status.textContent = 'Publishing your update…';
    try {
      await api.post('/project-posts', {
        projectId: projectSelect.value,
        achievement: document.getElementById('project-post-achievement').value,
        content: document.getElementById('project-post-content').value,
        rolesNeeded: document.getElementById('project-post-roles').value,
        requiredSkills: document.getElementById('project-post-skills').value
      });
      form.reset();
      composer.hidden = true;
      status.textContent = '';
      await loadProjectFeed();
      if (typeof window.toast === 'function') window.toast('Project update shared with Incolab developers.');
    } catch (error) {
      status.textContent = error.message || 'Could not publish your project update.';
    } finally {
      button.disabled = false;
    }
  });

  feed.addEventListener('click', async function (event) {
    var retry = event.target.closest('#project-post-retry');
    var request = event.target.closest('[data-request-project-post]');
    var remove = event.target.closest('[data-delete-project-post]');
    var response = event.target.closest('[data-post-interest-response]');
    var workspace = event.target.closest('[data-open-post-workspace]');
    try {
      if (retry) {
        await loadProjectFeed();
      } else if (request) {
        request.disabled = true;
        await api.post('/project-posts/' + encodeURIComponent(request.dataset.requestProjectPost) + '/interests', {});
        await loadProjectFeed();
        if (typeof window.toast === 'function') window.toast('Your collaboration request was sent.');
      } else if (remove) {
        if (!window.confirm('Delete this project update?')) return;
        await api.delete('/project-posts/' + encodeURIComponent(remove.dataset.deleteProjectPost));
        await loadProjectFeed();
      } else if (response) {
        response.disabled = true;
        await api.patch('/project-posts/' + encodeURIComponent(response.dataset.postId) + '/interests/' +
          encodeURIComponent(response.dataset.interestId), { status: response.dataset.postInterestResponse });
        await loadProjectFeed();
        if (response.dataset.postInterestResponse === 'accepted' && window.incolabRefreshCollaboration) {
          await window.incolabRefreshCollaboration();
        }
      } else if (workspace && window.incolabOpenProjectWorkspace) {
        window.incolabOpenProjectWorkspace(workspace.dataset.openPostWorkspace);
      }
    } catch (error) {
      if (typeof window.toast === 'function') window.toast(error.message || 'Could not complete that action.');
      else status.textContent = error.message || 'Could not complete that action.';
    }
  });

  window.incolabLoadProjectFeed = loadProjectFeed;
})();
