(function () {
  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join('') || 'I';
  }

  function handleFor(name) {
    return '@' + (name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'member');
  }

  function showError(container, message) {
    let status = container.querySelector('.auth-status');
    if (!status) {
      status = document.createElement('span');
      status.className = 'auth-status';
      status.setAttribute('role', 'status');
      container.appendChild(status);
    }
    status.textContent = message;
  }

  async function start() {
    const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
    if (response.status === 401) {
      window.location.replace('/login');
      return;
    }
    if (!response.ok) throw new Error('Could not verify your account. Refresh the page to try again.');

    const result = await response.json();
    const user = result.user;
    const name = user.displayName;
    const letters = initials(name);
    const header = document.querySelector('.main-head h1');
    const profileName = document.querySelector('.profile-name');
    const profileHandle = document.querySelector('.profile-handle');
    const role = document.querySelector('.role');
    const bio = document.querySelector('.profile-bio');
    const portraitInitials = document.querySelector('.portrait-initials');
    const portraitImage = document.querySelector('.portrait-image');
    const avatarInitials = document.querySelector('.small-avatar-initials');
    const avatarImage = document.querySelector('.small-avatar-image');
    const photoInput = document.querySelector('.profile-photo-input');
    const photoButtons = document.querySelectorAll('#profile-photo-button');
    const photoStatus = document.querySelector('.profile-photo-status');
    const topRight = document.querySelector('.topright');

    if (header) header.textContent = 'Welcome back, ' + name;
    if (profileName) profileName.textContent = name;
    if (profileHandle) profileHandle.textContent = handleFor(name);
    if (role) role.textContent = user.role || 'Software developer';
    if (bio) bio.textContent = user.bio || 'Build practical software, share progress, and bring product ideas to life with other developers.';
    const focusList = document.querySelector('.developer-focus-list');
    if (focusList) {
      const skills = Array.isArray(user.skills) && user.skills.length
        ? user.skills
        : ['Product development', 'Project building', 'Team collaboration'];
      focusList.replaceChildren(...skills.slice(0, 8).map(function (skill) {
        const item = document.createElement('span');
        item.textContent = skill;
        return item;
      }));
    }
    if (portraitInitials) portraitInitials.textContent = letters;
    if (avatarInitials) avatarInitials.textContent = letters;

    function setProfilePhoto(profilePhoto) {
      const hasPhoto = Boolean(profilePhoto);
      if (portraitImage) {
        portraitImage.src = profilePhoto || '';
        portraitImage.hidden = !hasPhoto;
      }
      if (portraitInitials) portraitInitials.hidden = hasPhoto;
      if (avatarImage) {
        avatarImage.src = profilePhoto || '';
        avatarImage.hidden = !hasPhoto;
      }
      if (avatarInitials) avatarInitials.hidden = hasPhoto;
      photoButtons.forEach(function (button) {
        const label = hasPhoto ? 'Change profile photo' : 'Add profile photo';
        button.setAttribute('aria-label', label);
        button.title = label;
      });
    }

    setProfilePhoto(user.profilePhoto);

    if (photoInput && photoButtons.length && photoStatus) {
      photoButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          photoInput.click();
        });
      });

      photoInput.addEventListener('change', async function () {
        const file = photoInput.files && photoInput.files[0];
        if (!file) return;

        photoButtons.forEach(function (button) { button.disabled = true; });
        photoStatus.textContent = 'Preparing your photo…';
        try {
          const profilePhoto = await window.prepareProfilePhoto(file);
          const sessionResponse = await fetch('/api/session', { credentials: 'same-origin' });
          const session = await sessionResponse.json();
          if (!sessionResponse.ok) throw new Error(session.error || 'Could not verify your session.');

          const saveResponse = await fetch('/api/auth/profile', {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrf },
            body: JSON.stringify({ profilePhoto: profilePhoto })
          });
          const result = await saveResponse.json();
          if (!saveResponse.ok) throw new Error(result.error || 'Could not update your profile photo.');

          setProfilePhoto(result.profilePhoto);
          photoStatus.textContent = 'Profile photo updated.';
        } catch (error) {
          photoStatus.textContent = error.message || 'Could not update your profile photo.';
        } finally {
          photoInput.value = '';
          photoButtons.forEach(function (button) { button.disabled = false; });
        }
      });
    }

    if (!topRight) return;
    if (topRight.querySelector('.auth-logout')) return;
    const logout = document.createElement('button');
    logout.className = 'auth-logout';
    logout.type = 'button';
    logout.textContent = 'Sign out';
    logout.addEventListener('click', async function () {
      logout.disabled = true;
      try {
        const sessionResponse = await fetch('/api/session', { credentials: 'same-origin' });
        const session = await sessionResponse.json();
        if (!sessionResponse.ok) throw new Error(session.error || 'Could not verify your session.');
        const logoutResponse = await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'X-CSRF-Token': session.csrf }
        });
        if (!logoutResponse.ok) {
          const result = await logoutResponse.json();
          throw new Error(result.error || 'Could not sign out. Please try again.');
        }
        window.location.replace('/login');
      } catch (error) {
        logout.disabled = false;
        showError(topRight, error.message || 'A network error occurred. Please try again.');
      }
    });
    topRight.appendChild(logout);
  }

  window.addEventListener('pageshow', function () {
    start().catch(function (error) {
      const topRight = document.querySelector('.topright');
      if (topRight) showError(topRight, error.message);
    });
  });
})();
