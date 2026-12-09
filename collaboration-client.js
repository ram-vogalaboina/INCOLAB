(function () {
  'use strict';

  var api = window.incolabApi;
  if (!api) {
    showError('The Incolab API client did not load. Refresh the page to try again.');
    return;
  }

  var views = {
    Overview: 'overview-view',
    Projects: 'projects-view',
    Activity: 'activity-view',
    Tasks: 'task-view',
    Workspace: 'workspace-view',
    'Team Finder': 'finder-view',
    Invitations: 'collab-view',
    Messages: 'message-view',
    GitHub: 'github-view'
  };
  var tabNames = ['Overview', 'Projects', 'Tasks', 'Workspace', 'Team Finder', 'Invitations', 'Messages', 'GitHub'];
  var currentPage = 'Overview';
  var currentUser = null;
  var projects = [];
  var tasks = [];
  var developers = [];
  var incoming = [];
  var outgoing = [];
  var workspaceData = null;
  var preferredWorkspaceId = '';
  var activeCollabTab = 'incoming';
  var conversations = [];
  var currentConversation = '';
  var messageSearch = '';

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

  function notify(message) {
    if (typeof window.toast === 'function') window.toast(message);
    else showError(message);
  }

  function showError(message, target) {
    if (target) {
      target.textContent = message;
      target.hidden = false;
    } else if (typeof window.toast === 'function') {
      window.toast(message);
    }
  }

  function projectSkills(project) {
    return String(project && project.skills || '')
      .split(/[,;|]/)
      .map(function (skill) { return skill.trim(); })
      .filter(Boolean);
  }

  function selectedProject() {
    var id = document.getElementById('match-project')?.value || document.getElementById('workspace-project-select')?.value;
    return projects.find(function (project) { return project.id === id; }) || projects[0] || null;
  }

  function setSelectOptions(select, items, placeholder, selectedValue) {
    if (!select) return;
    var oldValue = selectedValue || select.value;
    select.replaceChildren();
    var first = document.createElement('option');
    first.value = '';
    first.textContent = placeholder;
    select.appendChild(first);
    items.forEach(function (item) {
      var option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.name;
      select.appendChild(option);
    });
    if (items.some(function (item) { return item.id === oldValue; })) select.value = oldValue;
    else if (items.length) select.value = items[0].id;
  }

  function updateProjectControls() {
    var options = projects.map(function (project) {
      return { id: project.id, name: project.name + (project.skills ? ' · ' + project.skills : '') };
    });
    setSelectOptions(document.getElementById('match-project'), options, 'Choose a project');
    setSelectOptions(document.getElementById('invite-project'), projects.map(function (project) {
      return { id: project.id, name: project.name };
    }), 'Choose a project');

    var taskProject = document.getElementById('task-project');
    if (taskProject && taskProject.tagName !== 'SELECT') {
      var replacement = document.createElement('select');
      replacement.id = 'task-project';
      replacement.setAttribute('aria-label', 'Project');
      taskProject.replaceWith(replacement);
      taskProject = replacement;
    }
    if (taskProject) {
      var taskOptions = [{ id: '', name: 'General task' }].concat(projects.map(function (project) {
        return { id: project.id, name: project.name };
      }));
      setSelectOptions(taskProject, taskOptions, 'Choose a project');
      taskProject.value = '';
      taskProject.onchange = renderTaskAssignees;
    }
    renderTaskAssignees();
  }

  function renderTaskAssignees() {
    var select = document.getElementById('task-assignee');
    var projectId = document.getElementById('task-project')?.value;
    if (!select) return;
    var previous = select.value;
    select.replaceChildren();
    var unassigned = document.createElement('option');
    unassigned.value = '';
    unassigned.textContent = 'Unassigned';
    select.appendChild(unassigned);
    var project = projects.find(function (item) { return item.id === projectId; });
    (project && project.members || []).forEach(function (member) {
      var option = document.createElement('option');
      option.value = member.ownerId;
      option.textContent = member.displayName + ' · ' + (member.role || 'Collaborator');
      select.appendChild(option);
    });
    if (Array.from(select.options).some(function (option) { return option.value === previous; })) select.value = previous;
  }

  function addProfileEditor() {
    var finder = document.getElementById('finder-view');
    if (!finder || document.getElementById('developer-profile-settings')) return;
    var details = document.createElement('details');
    details.id = 'developer-profile-settings';
    details.className = 'developer-profile-settings';
    details.innerHTML = '<summary>Set up your developer profile</summary>' +
      '<form id="developer-profile-form">' +
      '<label>Professional role<input name="role" maxlength="80" placeholder="e.g. Frontend developer"></label>' +
      '<label>Skills, separated by commas<input name="skills" maxlength="400" placeholder="React, TypeScript, accessibility"></label>' +
      '<label>GitHub profile<input name="githubUrl" type="url" maxlength="300" placeholder="https://github.com/username"></label>' +
      '<label>Portfolio website<input name="portfolioUrl" type="url" maxlength="300" placeholder="https://your-site.dev"></label>' +
      '<label>Short introduction<textarea name="bio" maxlength="500" rows="2" placeholder="What do you enjoy building?"></textarea></label>' +
      '<label>Availability<select name="availability"><option value="available">Available now</option><option value="limited">Limited availability</option><option value="unavailable">Not looking right now</option></select></label>' +
      '<div class="profile-editor-actions"><span id="developer-profile-status" role="status"></span><button type="submit">Save developer profile</button></div>' +
      '</form>';
    var hero = finder.querySelector('.finder-hero');
    if (hero) hero.after(details);
    var form = document.getElementById('developer-profile-form');
    form.onsubmit = async function (event) {
      event.preventDefault();
      var status = document.getElementById('developer-profile-status');
      var values = new FormData(form);
      var payload = {
        role: String(values.get('role') || ''),
        skills: String(values.get('skills') || '').split(',').map(function (skill) { return skill.trim(); }).filter(Boolean),
        githubUrl: String(values.get('githubUrl') || '').trim(),
        portfolioUrl: String(values.get('portfolioUrl') || '').trim(),
        bio: String(values.get('bio') || ''),
        availability: String(values.get('availability') || 'available')
      };
      var button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        var result = await api.patch('/auth/profile', payload);
        currentUser = Object.assign({}, currentUser, result);
        renderProfileEditor();
        await loadDevelopers();
        drawCandidates();
        status.textContent = 'Profile saved and visible to other developers.';
      } catch (error) {
        status.textContent = error.message || 'Could not save your profile.';
      } finally {
        button.disabled = false;
      }
    };
  }

  function renderProfileEditor() {
    var form = document.getElementById('developer-profile-form');
    if (!currentUser) return;
    if (form) {
      form.elements.role.value = currentUser.role || '';
      form.elements.skills.value = (currentUser.skills || []).join(', ');
      form.elements.githubUrl.value = currentUser.githubUrl || '';
      form.elements.portfolioUrl.value = currentUser.portfolioUrl || '';
      form.elements.bio.value = currentUser.bio || '';
      form.elements.availability.value = currentUser.availability || 'available';
    }
    var role = document.querySelector('.role');
    var bio = document.querySelector('.profile-bio');
    if (role) role.textContent = currentUser.role || 'Software developer';
    if (bio) bio.textContent = currentUser.bio || 'Build practical software, share progress, and bring project ideas to life with other developers.';
    var focusList = document.querySelector('.developer-focus-list');
    if (focusList) {
      var skills = currentUser.skills && currentUser.skills.length ? currentUser.skills : ['Add skills to your developer profile'];
      focusList.replaceChildren(...skills.slice(0, 8).map(function (skill) {
        var item = document.createElement('span');
        item.textContent = skill;
        return item;
      }));
    }
  }

  async function loadProfile() {
    var result = await api.get('/auth/me');
    currentUser = result.user;
    renderProfileEditor();
    if (window.incolabRefreshOverview) window.incolabRefreshOverview();
  }

  async function loadProjects() {
    projects = await api.get('/projects');
    updateProjectControls();
    bindWorkspaceButtons();
    window.incolabProjectNames = function () {
      return projects.map(function (project) { return project.name; });
    };
    return projects;
  }

  async function loadTasks() {
    tasks = await api.get('/tasks');
    window.incolabTasks = tasks.map(function (task) {
      return Object.assign({}, task, { person: task.assignee || task.person || '' });
    });
    return tasks;
  }

  function updateTaskApiForProjects() {
    if (api.post && !api.post._projectAware) {
      var originalPost = api.post;
      var projectAwarePost = function (path, data) {
        if (path === '/tasks' && data) {
          var project = projects.find(function (item) {
            return item.id === data.projectId || item.id === data.project || item.name === data.project;
          });
          if (project) data = Object.assign({}, data, { projectId: project.id, project: project.name });
        }
        return originalPost(path, data);
      };
      projectAwarePost._projectAware = true;
      api.post = projectAwarePost;
    }
  }

  async function loadDevelopers() {
    var result = await api.get('/developers');
    developers = result.developers || [];
    var select = document.getElementById('invite-person');
    if (select) {
      select.replaceChildren();
      developers.forEach(function (developer) {
        var option = document.createElement('option');
        option.value = developer.id;
        option.textContent = developer.displayName + ' · ' + developer.role;
        select.appendChild(option);
      });
    }
    return developers;
  }

  function renderCandidate(developer, project, outgoingInvite) {
    var required = projectSkills(project);
    var skills = developer.skills || [];
    var matched = required.filter(function (skill) {
      return skills.some(function (ownSkill) { return ownSkill.toLowerCase() === skill.toLowerCase(); });
    });
    var score = required.length ? Math.round(matched.length / required.length * 100) : null;
    var isMember = Boolean(project.members && project.members.some(function (member) { return member.ownerId === developer.id; }));
    var pending = outgoingInvite && outgoingInvite.status === 'pending';
    var photo = developer.profilePhoto
      ? '<img class="candidate-photo" src="' + escapeHtml(developer.profilePhoto) + '" alt="" referrerpolicy="no-referrer">'
      : '<span class="candidate-avatar">' + escapeHtml(initials(developer.displayName)) + '</span>';
    var tags = skills.length
      ? skills.slice(0, 8).map(function (skill) { return '<span>' + escapeHtml(skill) + '</span>'; }).join('')
      : '<span class="candidate-skill-empty">Add skills to this profile</span>';
    var action = isMember
      ? '<button class="candidate-message" data-message-member="' + escapeHtml(developer.id) + '">Message</button>'
      : pending
        ? '<button disabled>Invitation sent</button>'
        : '<button class="invite-candidate" data-person="' + escapeHtml(developer.id) + '">Invite to project</button>';
    var profileLinks = [
      developer.githubUrl ? '<a href="' + escapeHtml(developer.githubUrl) + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' : '',
      developer.portfolioUrl ? '<a href="' + escapeHtml(developer.portfolioUrl) + '" target="_blank" rel="noopener noreferrer">Portfolio ↗</a>' : ''
    ].filter(Boolean).join('');
    var featuredProjects = (developer.projects || []).slice(0, 3).map(function (item) {
      return '<li><b>' + escapeHtml(item.name) + '</b><span>' + escapeHtml(item.achievement) + '</span></li>';
    }).join('');
    return '<article class="candidate"><div class="candidate-head">' + photo +
      '<span class="candidate-name"><b>' + escapeHtml(developer.displayName) + '</b><small>' + escapeHtml(developer.role || 'Software developer') + '</small></span>' +
      '<span class="fit-score">' + (score === null ? 'Set skills' : score + '% skill fit') + '</span></div>' +
      '<p class="candidate-bio">' + escapeHtml(developer.bio || 'This developer has not added an introduction yet.') + '</p>' +
      (profileLinks ? '<div class="candidate-profile-links">' + profileLinks + '</div>' : '') +
      '<div class="candidate-tags">' + tags + '</div>' +
      (featuredProjects ? '<div class="candidate-portfolio"><b>Featured work</b><ul>' + featuredProjects + '</ul></div>' : '') +
      '<div class="candidate-foot"><span class="availability ' + (developer.availability === 'available' ? '' : 'busy') + '"><i></i>' +
      escapeHtml({ available: 'Available now', limited: 'Limited availability', unavailable: 'Not looking' }[developer.availability] || 'Availability not set') +
      '</span>' + action + '</div></article>';
  }

  function drawCandidates() {
    var grid = document.getElementById('candidate-grid');
    var count = document.getElementById('finder-count');
    var project = selectedProject();
    if (!grid || !count) return;
    if (!projects.length) {
      count.textContent = 'Create or join a project to discover collaborators.';
      grid.innerHTML = '<div class="finder-empty">Your developer matches use the skills saved on a project. <button data-tab="Projects">Open ProjectsX</button></div>';
      return;
    }
    var query = (document.getElementById('find-query')?.value || '').trim().toLowerCase();
    var availability = document.getElementById('availability')?.value || 'any';
    var matching = developers.filter(function (developer) {
      var search = [developer.displayName, developer.role, developer.bio].concat(developer.skills || []).join(' ').toLowerCase();
      return (availability === 'any' || developer.availability === availability) && (!query || search.includes(query));
    }).map(function (developer) {
      var required = projectSkills(project);
      var overlap = required.filter(function (skill) {
        return (developer.skills || []).some(function (ownSkill) { return ownSkill.toLowerCase() === skill.toLowerCase(); });
      });
      return { developer: developer, score: required.length ? overlap.length / required.length : 0 };
    }).sort(function (a, b) { return b.score - a.score; });
    count.textContent = matching.length + ' registered developers · ranked by project skill overlap';
    var invite = outgoing.filter(function (item) { return item.projectId === project.id; });
    grid.innerHTML = matching.length
      ? matching.map(function (item) {
        var sent = invite.find(function (record) { return record.toId === item.developer.id; });
        return renderCandidate(item.developer, project, sent);
      }).join('')
      : '<div class="finder-empty">No other developer accounts match these filters yet. Invite a developer after they create an Incolab account.</div>';
  }

  async function loadInvitations() {
    var result = await api.get('/invitations');
    incoming = result.incoming || [];
    outgoing = result.outgoing || [];
    drawInvitations();
  }

  function renderInvitation(item, isIncoming) {
    var name = isIncoming ? item.fromName : item.toName;
    var projectName = item.projectName || 'Project unavailable';
    var status = item.status.charAt(0).toUpperCase() + item.status.slice(1);
    var actions = isIncoming && item.status === 'pending'
      ? '<div class="request-actions"><button class="decline" data-decline="' + escapeHtml(item.id) + '">Decline</button><button class="accept" data-accept="' + escapeHtml(item.id) + '">Accept request</button></div>'
      : '';
    return '<article class="request"><div class="request-head"><i class="request-avatar">' + escapeHtml(initials(name)) + '</i>' +
      '<span class="request-name"><b>' + escapeHtml(name) + '</b><small>' + escapeHtml(item.role || 'Collaborator') + '</small></span>' +
      '<span class="request-status">' + escapeHtml(status) + '</span></div>' +
      '<p class="request-text">' + escapeHtml(item.note || (isIncoming ? 'Invitation to collaborate on a project.' : 'Invitation sent to join a project.')) + '</p>' +
      '<div class="request-meta"><span>' + escapeHtml(projectName) + '</span><span>' + escapeHtml(new Date(item.createdAt).toLocaleDateString()) + '</span></div>' +
      actions + '</article>';
  }

  function allMembers() {
    var members = [];
    projects.forEach(function (project) {
      (project.members || []).forEach(function (member) {
        if (!currentUser || member.ownerId !== currentUser.id) {
          var existing = members.find(function (item) { return item.ownerId === member.ownerId; });
          if (!existing) members.push(Object.assign({ projectNames: [project.name] }, member));
          else if (!existing.projectNames.includes(project.name)) existing.projectNames.push(project.name);
        }
      });
    });
    return members;
  }

  function drawInvitations() {
    var incomingCount = incoming.filter(function (item) { return item.status === 'pending'; }).length;
    var outgoingCount = outgoing.filter(function (item) { return item.status === 'pending'; }).length;
    var members = allMembers();
    setText('incoming-count', incomingCount);
    setText('sent-count', outgoingCount);
    setText('member-count', members.length);
    setText('received-badge', incomingCount);
    setText('sent-badge', outgoingCount);
    var list = document.getElementById('collab-list');
    var directory = document.getElementById('team-directory');
    var items = activeCollabTab === 'incoming' ? incoming : activeCollabTab === 'sent' ? outgoing : members;
    setText('collab-list-title', activeCollabTab === 'incoming' ? 'Received invitations' : activeCollabTab === 'sent' ? 'Sent invitations' : 'Project members');
    setText('collab-list-subtitle', activeCollabTab === 'incoming' ? 'Invitations sent to your Incolab account.' : activeCollabTab === 'sent' ? 'Track invitations you have sent to developers.' : 'People who have accepted a project invitation.');
    var labels = document.querySelectorAll('.collab-stats article span');
    if (labels[0]) labels[0].textContent = 'Pending invitations';
    if (labels[1]) labels[1].textContent = 'Pending sent';
    if (labels[2]) labels[2].textContent = 'Project members';
    var directoryDescription = document.querySelector('.collab-layout aside p');
    if (directoryDescription) directoryDescription.textContent = 'Registered collaborators on your projects.';
    list.innerHTML = items.length
      ? (activeCollabTab === 'members'
        ? items.map(function (member) {
          return '<div class="team-member"><i class="request-avatar">' + escapeHtml(initials(member.displayName)) + '</i><span><b>' + escapeHtml(member.displayName) + '</b><small>' + escapeHtml(member.role || 'Collaborator') + ' · ' + escapeHtml(member.projectNames.join(', ')) + '</small></span><button class="member-message" data-message-member="' + escapeHtml(member.ownerId) + '" data-project-id="' + escapeHtml((projects.find(function (project) { return project.members.some(function (item) { return item.ownerId === member.ownerId; }); }) || {}).id || '') + '">Message</button></div>';
        }).join('')
        : items.map(function (item) { return renderInvitation(item, activeCollabTab === 'incoming'); }).join(''))
      : '<div class="empty-requests">' + (activeCollabTab === 'incoming' ? 'No invitations have been sent to this account yet.' : activeCollabTab === 'sent' ? 'You have not sent any invitations yet.' : 'Accepted project members will appear here.') + '</div>';
    directory.innerHTML = members.length
      ? members.slice(0, 8).map(function (member) {
        return '<div class="team-member"><i class="request-avatar">' + escapeHtml(initials(member.displayName)) + '</i><span><b>' + escapeHtml(member.displayName) + '</b><small>' + escapeHtml(member.role || 'Collaborator') + '</small></span><em>Member</em></div>';
      }).join('')
      : '<div class="empty-requests">No project members yet. Invite another developer to start collaborating.</div>';
  }

  function setText(id, value) {
    var element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  async function sendInvitation(recipientId, projectId, role, note) {
    if (!recipientId || !projectId) throw new Error('Choose a developer and project.');
    await api.post('/invitations', { recipientId: recipientId, projectId: projectId, role: role || 'Collaborator', note: note || '' });
    await loadInvitations();
    drawCandidates();
    notify('Invitation sent to the developer’s Incolab account.');
  }

  async function changeInvitation(id, status) {
    await api.patch('/invitations/' + encodeURIComponent(id), { status: status });
    await Promise.all([loadInvitations(), loadProjects()]);
    drawCandidates();
    notify(status === 'accepted' ? 'Invitation accepted. The project is now shared with you.' : 'Invitation declined.');
  }

  async function loadWorkspace(projectId) {
    if (!projectId) {
      workspaceData = null;
      renderWorkspace();
      return;
    }
    workspaceData = await api.get('/projects/' + encodeURIComponent(projectId) + '/workspace');
    renderWorkspace();
  }

  function addWorkspaceSelector() {
    var banner = document.querySelector('.ws-banner > div');
    if (!banner || document.getElementById('workspace-project-select')) return;
    var label = document.createElement('label');
    label.className = 'workspace-project-picker';
    label.innerHTML = '<span>Choose project</span><select id="workspace-project-select"></select>';
    var tags = banner.querySelector('.ws-tags');
    if (tags) tags.after(label);
    else banner.appendChild(label);
    label.querySelector('select').onchange = function () {
      loadWorkspace(this.value).catch(function (error) { notify(error.message || 'Could not load this project workspace.'); });
    };
  }

  function renderWorkspace() {
    addWorkspaceSelector();
    var select = document.getElementById('workspace-project-select');
    if (select) {
      var chosen = workspaceData && workspaceData.project.id;
      setSelectOptions(select, projects.map(function (project) {
        return { id: project.id, name: project.name + (project.isOwner ? ' · Owner' : ' · Member') };
      }), 'Choose a project', chosen);
      if (chosen) select.value = chosen;
    }
    var data = workspaceData;
    var project = data && data.project;
    if (!project) {
      setText('ws-title', projects.length ? 'Choose a project' : 'No projects yet');
      setText('ws-description', projects.length ? 'Select a saved project to see its real tasks, collaborators, and activity.' : 'Create a project first. Your workspace will show its saved tasks and team activity here.');
      setText('ws-category', 'Project workspace');
      document.querySelectorAll('.ws-stats article b').forEach(function (value) { value.textContent = '0'; });
      document.querySelectorAll('.ws-panel').forEach(function (panel) {
        var content = panel.querySelector('p');
        if (content) content.textContent = 'Select a project to load saved workspace data.';
        panel.querySelectorAll('.ws-member,.ws-mile,.ws-event').forEach(function (row) { row.remove(); });
      });
      return;
    }
    setText('ws-title', project.name);
    setText('ws-description', project.description || 'No project description has been added yet.');
    setText('ws-category', project.skills || project.status || 'Project');
    var tags = document.querySelectorAll('.ws-tags span');
    if (tags[1]) tags[1].textContent = project.status || 'Active';
    if (tags[2]) tags[2].textContent = project.isOwner ? 'Owner workspace' : 'Shared workspace';
    var members = data.members || [];
    var projectTasks = data.tasks || [];
    var total = projectTasks.length;
    var completed = projectTasks.filter(function (task) { return task.status === 'done'; }).length;
    var progress = total ? Math.round(completed / total * 100) : 0;
    var stats = document.querySelectorAll('.ws-stats article');
    var statValues = [members.length, projectTasks.filter(function (task) { return task.status !== 'done'; }).length, completed, progress + '%'];
    var statLabels = ['Team members', 'Open tasks', 'Completed tasks', 'Task progress'];
    stats.forEach(function (item, index) {
      var label = item.querySelector('span');
      var value = item.querySelector('b');
      if (label) label.textContent = statLabels[index];
      if (value) value.textContent = statValues[index];
    });

    var panels = Array.from(document.querySelectorAll('.ws-panel'));
    var teamPanel = panels.find(function (panel) { return panel.querySelector('h3')?.textContent === 'Project team'; });
    if (teamPanel) {
      teamPanel.querySelector('p').textContent = 'Registered Incolab members with access to this project.';
      teamPanel.querySelectorAll('.ws-member').forEach(function (element) { element.remove(); });
      members.forEach(function (member) {
        var row = document.createElement('div');
        row.className = 'ws-member';
        row.innerHTML = '<i class="ws-avatar">' + escapeHtml(initials(member.displayName)) + '</i><span>' + escapeHtml(member.displayName) + '<small>' + escapeHtml(member.role) + '</small></span>' +
          (currentUser && member.ownerId === currentUser.id ? '<span class="ws-state">You</span>' : '<button class="ws-open" data-message-member="' + escapeHtml(member.ownerId) + '" data-project-id="' + escapeHtml(project.id) + '">Message</button>');
        teamPanel.appendChild(row);
      });
    }

    var overviewPanel = panels.find(function (panel) { return panel.querySelector('h3')?.textContent === 'Project overview'; });
    if (overviewPanel) {
      overviewPanel.querySelector('p').textContent = total ? `${completed} of ${total} tasks completed.` : 'Add tasks to track progress with your team.';
      var track = overviewPanel.querySelector('.ws-progress i');
      if (track) track.style.width = progress + '%';
      var note = overviewPanel.querySelector('.ws-empty-note');
      if (note) note.textContent = total ? 'Progress is calculated from completed project tasks.' : 'Project progress will appear after the first task is added.';
    }

    var progressPanel = panels.find(function (panel) {
      var title = panel.querySelector('h3')?.textContent;
      return title === 'Milestones' || title === 'Task progress';
    });
    if (progressPanel) {
      progressPanel.querySelector('h3').textContent = 'Task progress';
      progressPanel.querySelector('p').textContent = 'Live counts from this project’s task board.';
      progressPanel.querySelectorAll('.ws-mile').forEach(function (row) { row.remove(); });
      [['todo', 'To do'], ['progress', 'In progress'], ['review', 'In review'], ['done', 'Completed']].forEach(function (entry) {
        var row = document.createElement('div');
        row.className = 'ws-mile';
        var count = projectTasks.filter(function (task) { return task.status === entry[0]; }).length;
        row.innerHTML = '<i>' + (entry[0] === 'done' ? '✓' : '•') + '</i><span>' + entry[1] + '</span><span class="ws-state">' + count + '</span>';
        progressPanel.appendChild(row);
      });
    }

    var resourcePanel = panels.find(function (panel) { return panel.querySelector('h3')?.textContent === 'Shared resources'; });
    if (resourcePanel) {
      resourcePanel.querySelector('p').textContent = 'Project tools and references available to the team.';
      var sampleBrief = resourcePanel.querySelector('.ws-resource');
      if (sampleBrief && !sampleBrief.closest('#workspace-github-repos')) sampleBrief.remove();
      var projectMessages = resourcePanel.querySelector('.ws-project-messages');
      if (!projectMessages) {
        var messageRow = document.createElement('div');
        messageRow.className = 'ws-resource ws-project-messages';
        messageRow.innerHTML = '<i class="ws-avatar">✉</i><span>Project messages<small>Talk with accepted project members.</small></span><button class="ws-open" data-open-messages>Open</button>';
        resourcePanel.appendChild(messageRow);
      }
    }

    var activityPanel = panels.find(function (panel) { return panel.querySelector('h3')?.textContent === 'Workspace activity'; });
    if (activityPanel) {
      activityPanel.querySelector('p').textContent = 'Saved project and task updates.';
      activityPanel.querySelectorAll('.ws-event,.ws-empty').forEach(function (row) { row.remove(); });
      var activities = data.activities || [];
      activityPanel.insertAdjacentHTML('beforeend', activities.length
        ? activities.slice(0, 8).map(function (item) {
          return '<div class="ws-event"><i>' + escapeHtml(initials(item.entityName)) + '</i><span>' + escapeHtml(item.summary) + '<small>' + escapeHtml(new Date(item.createdAt).toLocaleString()) + '</small></span></div>';
        }).join('')
        : '<div class="ws-empty">No project activity has been recorded yet.</div>');
    }

    var nextPanel = panels.find(function (panel) { return panel.querySelector('h3')?.textContent === 'Next team actions'; });
    if (nextPanel) {
      nextPanel.querySelector('p').textContent = 'Quick actions for this saved project.';
      nextPanel.querySelectorAll('.ws-event').forEach(function (row) { row.remove(); });
      nextPanel.insertAdjacentHTML('beforeend', '<button class="ws-event ws-action" data-invite-project="' + escapeHtml(project.id) + '"><i>＋</i><span>Invite a developer to this project</span></button><button class="ws-event ws-action" data-open-messages><i>✉</i><span>Open project messages</span></button>');
    }
  }

  async function loadWorkspaceData() {
    await loadProjects();
    await loadTasks();
    var id = preferredWorkspaceId || document.getElementById('workspace-project-select')?.value || projects[0]?.id;
    preferredWorkspaceId = '';
    if (id) await loadWorkspace(id);
    else renderWorkspace();
  }

  function bindWorkspaceButtons() {
    document.querySelectorAll('.workspace-open').forEach(function (button) {
      if (button.dataset.liveWorkspace === 'true') return;
      button.dataset.liveWorkspace = 'true';
      button.onclick = function (event) {
        event.stopPropagation();
        var card = button.closest('.repo');
        var title = card && card.querySelector('.repo-name')?.textContent.trim();
        var project = projects.find(function (item) { return title === item.name || (title && title.startsWith(item.name)); }) || projects[0];
        preferredWorkspaceId = project && project.id || '';
        showPage('Workspace');
      };
    });
  }

  async function loadInvitationsAndProjects() {
    await Promise.all([loadProjects(), loadDevelopers(), loadInvitations()]);
    drawCandidates();
  }

  function drawThreads() {
    var root = document.getElementById('thread-list');
    if (!root) return;
    var filtered = conversations.filter(function (conversation) {
      return (conversation.name + ' ' + conversation.projectName + ' ' + conversation.lastMessageText).toLowerCase().includes(messageSearch);
    });
    root.innerHTML = filtered.length ? filtered.map(function (conversation) {
      var name = conversation.name || conversation.projectName || 'Conversation';
      return '<button class="thread-item ' + (conversation.id === currentConversation ? 'active' : '') + '" data-thread="' + escapeHtml(conversation.id) + '">' +
        '<i class="thread-avatar ' + (conversation.type === 'project' ? 'group' : '') + '">' + escapeHtml(initials(name)) + '</i>' +
        '<span class="thread-meta"><b>' + escapeHtml(name) + '</b><small>' + escapeHtml(conversation.lastMessageText || conversation.projectName || 'No messages yet') + '</small></span>' +
        (conversation.unread ? '<span class="thread-unread">' + conversation.unread + '</span>' : '') + '</button>';
    }).join('') : '<div class="empty-requests">No conversations yet. Accept an invitation or open a project member’s profile to start messaging.</div>';
  }

  function drawChat(messages, conversation) {
    var head = document.getElementById('chat-head');
    var body = document.getElementById('chat-body');
    var input = document.getElementById('chat-input');
    var name = conversation && (conversation.name || conversation.projectName);
    if (!conversation) {
      head.innerHTML = '';
      body.innerHTML = '<div class="empty-requests">Choose a conversation to view messages.</div>';
      input.disabled = true;
      return;
    }
    input.disabled = false;
    head.innerHTML = '<i class="thread-avatar ' + (conversation.type === 'project' ? 'group' : '') + '">' + escapeHtml(initials(name)) + '</i><span><b>' + escapeHtml(name || 'Conversation') + '</b><small>' + escapeHtml(conversation.projectName || (conversation.type === 'project' ? 'Project group' : 'Direct message')) + '</small></span><span class="chat-status">Shared</span>';
    body.innerHTML = messages.length ? messages.map(function (message) {
      var mine = currentUser && message.senderId === currentUser.id;
      return '<div class="bubble-row ' + (mine ? 'mine' : '') + '">' +
        (mine ? '' : '<div><div class="bubble-name">' + escapeHtml(message.senderName) + '</div>') +
        '<div class="bubble">' + escapeHtml(message.text) + '<div class="bubble-meta">' + escapeHtml(new Date(message.createdAt).toLocaleString()) + '</div></div>' +
        (mine ? '' : '</div>') + '</div>';
    }).join('') : '<div class="empty-requests">No messages here yet. Start the conversation.</div>';
    body.scrollTop = body.scrollHeight;
  }

  async function loadConversation(id) {
    if (!id) {
      currentConversation = '';
      drawThreads();
      drawChat([], null);
      return;
    }
    var selected = conversations.find(function (item) { return item.id === id; });
    if (!selected) return;
    currentConversation = id;
    var result = await api.get('/messages/conversations/' + encodeURIComponent(id));
    conversations = conversations.map(function (item) {
      return item.id === id ? Object.assign({}, item, { unread: 0 }) : item;
    });
    drawThreads();
    drawChat(result.messages || [], selected);
  }

  async function loadConversations() {
    var result = await api.get('/messages');
    conversations = result.conversations || [];
    var selected = conversations.find(function (item) { return item.id === currentConversation; }) || conversations[0];
    await loadConversation(selected && selected.id);
  }

  async function startMessage(recipientId, projectId) {
    var response = await api.post('/messages/conversations', { recipientId: recipientId, projectId: projectId });
    await loadConversations();
    currentConversation = response.conversation.id;
    await loadConversation(currentConversation);
    showPage('Messages');
  }

  function showPage(name) {
    if (name === 'Community') name = 'Projects';
    else if (name === 'Contributions') name = 'GitHub';
    if (!views[name]) name = 'Overview';
    currentPage = name;
    document.querySelectorAll('.topnav [data-tab],.tabs [data-tab]').forEach(function (button) {
      button.classList.toggle('active', button.dataset.tab === name);
    });
    Object.keys(views).forEach(function (key) {
      var element = document.getElementById(views[key]);
      if (element) element.style.display = key === name ? (key === 'Overview' ? '' : 'block') : 'none';
    });
    document.getElementById('sidebar')?.classList.remove('open');
    if (name === 'Workspace') {
      workspaceData = null;
      renderWorkspace();
      loadWorkspaceData().catch(function (error) { notify(error.message || 'Could not load the project workspace.'); });
    }
    if (name === 'Team Finder') {
      setText('finder-count', 'Loading registered developer profiles…');
      var grid = document.getElementById('candidate-grid');
      if (grid) grid.innerHTML = '<div class="finder-empty">Loading developers and project requirements…</div>';
      Promise.all([loadProjects(), loadDevelopers(), loadInvitations()]).then(drawCandidates).catch(function (error) {
        setText('finder-count', 'Developer search is unavailable.');
        if (grid) grid.innerHTML = '<div class="finder-empty">Could not load registered developer profiles.</div>';
        notify(error.message || 'Could not load developer profiles.');
      });
    }
    if (name === 'Invitations') {
      var invitationList = document.getElementById('collab-list');
      if (invitationList) invitationList.innerHTML = '<div class="empty-requests">Loading invitations…</div>';
      loadInvitationsAndProjects().catch(function (error) {
        if (invitationList) invitationList.innerHTML = '<div class="empty-requests">Could not load invitations.</div>';
        notify(error.message || 'Could not load invitations.');
      });
    }
    if (name === 'Messages') {
      var threadList = document.getElementById('thread-list');
      if (threadList) threadList.innerHTML = '<div class="empty-requests">Loading shared conversations…</div>';
      loadConversations().catch(function (error) {
        if (threadList) threadList.innerHTML = '<div class="empty-requests">Could not load messages.</div>';
        notify(error.message || 'Could not load messages.');
      });
    }
    if (name === 'Projects') {
      loadProjects().catch(function (error) { notify(error.message || 'Could not load projects.'); });
      if (window.incolabLoadProjectFeed) window.incolabLoadProjectFeed();
    }
    if (name === 'Activity' && window.incolabRenderActivity) window.incolabRenderActivity();
    if (name === 'GitHub' && window.incolabRefreshRepositoryProjects) window.incolabRefreshRepositoryProjects();
  }

  tabNames.forEach(function (name) {
    document.querySelectorAll('.topnav,.tabs').forEach(function (navigation) {
      if (navigation.querySelector('[data-tab="' + name + '"]')) return;
      var button = document.createElement('button');
      button.dataset.tab = name;
      button.textContent = name === 'Projects' ? 'ProjectsX' : name;
      navigation.appendChild(button);
    });
    document.querySelectorAll('.topnav [data-tab="Activity"],.topnav [data-tab="Portfolio"],.tabs [data-tab="Activity"],.tabs [data-tab="Portfolio"]').forEach(function (button) {
      button.remove();
    });
  });
  document.querySelectorAll('[data-tab]').forEach(function (button) {
    button.onclick = function (event) {
      event.preventDefault();
      showPage(button.dataset.tab);
    };
  });
  document.querySelectorAll('[data-action="Projects"]').forEach(function (button) {
    button.onclick = function () { showPage('Projects'); };
  });

  var projectSelect = document.getElementById('match-project');
  var search = document.getElementById('find-query');
  var availability = document.getElementById('availability');
  if (projectSelect) projectSelect.onchange = drawCandidates;
  if (search) search.oninput = drawCandidates;
  if (availability) availability.onchange = drawCandidates;

  var candidateGrid = document.getElementById('candidate-grid');
  if (candidateGrid) candidateGrid.onclick = function (event) {
    var projectsButton = event.target.closest('[data-tab="Projects"]');
    var inviteButton = event.target.closest('[data-person]');
    var messageButton = event.target.closest('[data-message-member]');
    if (projectsButton) showPage('Projects');
    if (inviteButton) {
      var project = selectedProject();
      var developer = developers.find(function (item) { return item.id === inviteButton.dataset.person; });
      sendInvitation(inviteButton.dataset.person, project && project.id, developer && developer.role, '').catch(function (error) { notify(error.message || 'Could not send this invitation.'); });
    }
    if (messageButton) startMessage(messageButton.dataset.messageMember, selectedProject()?.id).catch(function (error) { notify(error.message || 'Could not open this conversation.'); });
  };

  document.querySelectorAll('[data-collab-tab]').forEach(function (button) {
    button.onclick = function () {
      activeCollabTab = button.dataset.collabTab;
      document.querySelectorAll('[data-collab-tab]').forEach(function (item) { item.classList.toggle('active', item === button); });
      drawInvitations();
    };
  });
  var collabList = document.getElementById('collab-list');
  if (collabList) collabList.onclick = function (event) {
    var accept = event.target.closest('[data-accept]');
    var decline = event.target.closest('[data-decline]');
    if (accept) changeInvitation(accept.dataset.accept, 'accepted').catch(function (error) { notify(error.message || 'Could not accept this invitation.'); });
    if (decline) changeInvitation(decline.dataset.decline, 'declined').catch(function (error) { notify(error.message || 'Could not decline this invitation.'); });
  };
  var teamDirectory = document.getElementById('team-directory');
  if (teamDirectory) teamDirectory.onclick = handleMessageButton;

  function handleMessageButton(event) {
    var button = event.target.closest('[data-message-member]');
    if (button) startMessage(button.dataset.messageMember, button.dataset.projectId || selectedProject()?.id).catch(function (error) { notify(error.message || 'Could not open this conversation.'); });
  }

  var inviteModal = document.getElementById('invite-modal');
  var inviteForm = document.getElementById('invite-form');
  var inviteOpen = document.getElementById('open-invite');
  var inviteSubmit = inviteForm && inviteForm.querySelector('button.send');
  if (inviteSubmit) inviteSubmit.textContent = 'Send invitation';
  async function openInviteModal(projectId) {
    await Promise.all([loadProjects(), loadDevelopers()]);
    if (!projects.length || !developers.length) {
      notify(!projects.length ? 'Create a project before inviting a developer.' : 'No other developer accounts are available yet.');
      return;
    }
    setSelectOptions(document.getElementById('invite-project'), projects.map(function (project) {
      return { id: project.id, name: project.name };
    }), 'Choose a project', projectId || selectedProject()?.id);
    inviteModal.style.display = 'flex';
    inviteModal.classList.add('open');
  }
  if (inviteOpen && inviteModal) inviteOpen.onclick = function () {
    openInviteModal().catch(function (error) { notify(error.message || 'Could not load developers and projects.'); });
  };
  var inviteCancel = document.getElementById('invite-cancel');
  if (inviteCancel && inviteModal) inviteCancel.onclick = function () {
    inviteModal.style.display = 'none';
    inviteModal.classList.remove('open');
  };
  if (inviteForm) inviteForm.onsubmit = async function (event) {
    event.preventDefault();
    var form = event.currentTarget;
    var button = form.querySelector('button.send');
    button.disabled = true;
    try {
      await sendInvitation(
        document.getElementById('invite-person').value,
        document.getElementById('invite-project').value,
        document.getElementById('invite-role').value,
        document.getElementById('invite-note').value
      );
      form.reset();
      inviteModal.style.display = 'none';
      inviteModal.classList.remove('open');
      showPage('Invitations');
    } catch (error) {
      notify(error.message || 'Could not send this invitation.');
    } finally {
      button.disabled = false;
    }
  };

  var inviteWorkspace = document.getElementById('ws-invite');
  if (inviteWorkspace) inviteWorkspace.onclick = function () {
    showPage('Invitations');
    openInviteModal(workspaceData && workspaceData.project.id).catch(function (error) { notify(error.message || 'Could not open the invitation form.'); });
  };
  var taskShortcut = document.getElementById('ws-tasks');
  var taskShortcutAlt = document.getElementById('ws-task-shortcut');
  if (taskShortcut) taskShortcut.onclick = function () { showPage('Tasks'); };
  if (taskShortcutAlt) taskShortcutAlt.onclick = function () { showPage('Tasks'); };
  var githubShortcut = document.getElementById('ws-github');
  if (githubShortcut) githubShortcut.onclick = function () { showPage('GitHub'); };
  var workspaceRoot = document.getElementById('workspace-view');
  if (workspaceRoot) workspaceRoot.onclick = function (event) {
    var invite = event.target.closest('[data-invite-project]');
    var messagesButton = event.target.closest('[data-open-messages]');
    if (invite) {
      showPage('Invitations');
      openInviteModal(invite.dataset.inviteProject).catch(function (error) { notify(error.message || 'Could not open the invitation form.'); });
    }
    if (messagesButton) showPage('Messages');
    handleMessageButton(event);
  };

  var threadSearch = document.getElementById('thread-search');
  if (threadSearch) threadSearch.oninput = function () {
    messageSearch = this.value.trim().toLowerCase();
    drawThreads();
  };
  var threadList = document.getElementById('thread-list');
  if (threadList) threadList.onclick = function (event) {
    var button = event.target.closest('[data-thread]');
    if (button) loadConversation(button.dataset.thread).catch(function (error) { notify(error.message || 'Could not load this conversation.'); });
  };
  var chatForm = document.getElementById('chat-form');
  var chatFootnote = document.querySelector('.chat-footnote');
  if (chatFootnote) chatFootnote.textContent = 'Messages are stored for signed-in project collaborators and refresh across accounts.';
  var messageBadge = document.querySelector('#message-view .collab-banner > span');
  if (messageBadge) messageBadge.textContent = 'Shared project messaging';
  if (chatForm) chatForm.onsubmit = async function (event) {
    event.preventDefault();
    var input = document.getElementById('chat-input');
    var text = input.value.trim();
    if (!text || !currentConversation) return;
    var button = chatForm.querySelector('button');
    button.disabled = true;
    try {
      await api.post('/messages/conversations/' + encodeURIComponent(currentConversation), { text: text });
      input.value = '';
      await loadConversations();
    } catch (error) {
      notify(error.message || 'Could not send this message.');
    } finally {
      button.disabled = false;
      input.focus();
    }
  };

  function loadAuthAndWorkspace() {
    return Promise.all([loadProfile(), loadProjects(), loadTasks()]).then(function () {
      updateTaskApiForProjects();
      drawCandidates();
      if (currentPage === 'Workspace') return loadWorkspaceData();
    });
  }

  addProfileEditor();
  addWorkspaceSelector();
  updateProjectControls();
  var projectCards = document.getElementById('projects');
  if (projectCards) new MutationObserver(bindWorkspaceButtons).observe(projectCards, { childList: true, subtree: true });
  var candidateRoot = document.getElementById('candidate-grid');
  if (candidateRoot) candidateRoot.innerHTML = '<div class="finder-empty">Developer profiles are loaded from registered Incolab accounts.</div>';
  var contributionPanel = Array.from(document.querySelectorAll('.github-panel')).find(function (panel) {
    return panel.querySelector('h3')?.textContent === 'Contribution summary';
  });
  if (contributionPanel) {
    var contributionCopy = contributionPanel.querySelector('p');
    var contributionNote = contributionPanel.querySelector('.gh-note');
    if (contributionCopy) contributionCopy.textContent = 'Current-year GitHub activity, refreshed when you sync your account.';
    if (contributionNote) contributionNote.textContent = 'Connect GitHub to load current-year contribution totals.';
  }
  var profileForm = document.getElementById('developer-profile-form');
  if (profileForm) profileForm.addEventListener('reset', function () { window.setTimeout(renderProfileEditor, 0); });
  loadAuthAndWorkspace().catch(function (error) {
    notify(error.message || 'Could not load your collaboration workspace.');
  });

  window.createCollaborationInvite = function (displayName) {
    var developer = developers.find(function (item) { return item.displayName === displayName || item.id === displayName; });
    var project = selectedProject();
    if (!developer || !project) {
      notify('Choose a project and a registered developer first.');
      return Promise.resolve();
    }
    return sendInvitation(developer.id, project.id, developer.role, '');
  };
  window.incolabStartMessage = startMessage;
  window.incolabOpenProjectWorkspace = function (projectId) {
    preferredWorkspaceId = projectId;
    showPage('Workspace');
  };
  window.incolabRefreshCollaboration = function () {
    return Promise.all([loadProjects(), loadTasks(), loadInvitations(), loadConversations()]);
  };
  window.incolabRenameLinkedProject = function (oldName, newName) {
    return api.post('/github/projects/rename', { oldName: oldName, newName: newName });
  };

  window.setInterval(function () {
    if (currentPage === 'Messages' && document.visibilityState === 'visible') {
      loadConversations().catch(function (error) { notify(error.message || 'Could not refresh messages.'); });
    }
  }, 20000);
})();
