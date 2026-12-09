(function () {
  const form = document.getElementById('auth-form');
  const nameField = document.getElementById('name-field');
  const nameInput = document.getElementById('display-name');
  const photoField = document.getElementById('photo-field');
  const photoInput = document.getElementById('profile-photo-input');
  const photoPreview = document.getElementById('photo-preview-image');
  const photoInitials = document.getElementById('photo-initials');
  const photoSelectButton = document.getElementById('photo-select-button');
  const photoRemoveButton = document.getElementById('photo-remove-button');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const passwordHint = document.getElementById('password-hint');
  const submitButton = document.getElementById('submit-button');
  const switchButton = document.getElementById('switch-mode');
  const switchCopy = document.getElementById('switch-copy');
  const errorBox = document.getElementById('form-error');
  const title = document.getElementById('form-title');
  const eyebrow = document.getElementById('form-eyebrow');
  const description = document.getElementById('form-description');
  let mode = 'login';
  let csrf = '';
  let profilePhoto = '';
  let photoProcessing = false;

  function initials(value) {
    return value.trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join('') || 'IN';
  }

  function showPhoto(dataUrl) {
    profilePhoto = dataUrl;
    photoPreview.hidden = !dataUrl;
    photoPreview.src = dataUrl || '';
    photoInitials.hidden = Boolean(dataUrl);
    photoRemoveButton.hidden = !dataUrl;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }

  function setMode(nextMode) {
    mode = nextMode;
    const registering = mode === 'register';
    nameField.hidden = !registering;
    photoField.hidden = !registering;
    nameInput.required = registering;
    passwordHint.hidden = !registering;
    passwordInput.autocomplete = registering ? 'new-password' : 'current-password';
    title.textContent = registering ? 'Create your account' : 'Sign in';
    eyebrow.textContent = registering ? 'GET STARTED' : 'WELCOME BACK';
    description.textContent = registering
      ? 'Create your private workspace and start building.'
      : 'Pick up where your team left off.';
    submitButton.firstChild.textContent = registering ? 'Create account ' : 'Sign in ';
    switchCopy.textContent = registering ? 'Already have an account?' : 'New to Incolab?';
    switchButton.textContent = registering ? 'Sign in' : 'Create an account';
    photoInitials.textContent = initials(nameInput.value);
    if (!registering) {
      photoInput.value = '';
      showPhoto('');
    }
    showError('');
  }

  nameInput.addEventListener('input', function () {
    if (!profilePhoto) photoInitials.textContent = initials(nameInput.value);
  });

  photoSelectButton.addEventListener('click', function () {
    photoInput.click();
  });

  photoInput.addEventListener('change', async function () {
    const file = photoInput.files && photoInput.files[0];
    if (!file) return;

    photoProcessing = true;
    submitButton.disabled = true;
    switchButton.disabled = true;
    photoSelectButton.disabled = true;
    photoRemoveButton.disabled = true;
    try {
      const dataUrl = await window.prepareProfilePhoto(file);
      showPhoto(dataUrl);
      showError('');
    } catch (error) {
      photoInput.value = '';
      showError(error.message || 'Could not prepare that photo.');
    } finally {
      photoProcessing = false;
      submitButton.disabled = false;
      switchButton.disabled = false;
      photoSelectButton.disabled = false;
      photoRemoveButton.disabled = false;
    }
  });

  photoRemoveButton.addEventListener('click', function () {
    photoInput.value = '';
    showPhoto('');
  });

  switchButton.addEventListener('click', function () {
    setMode(mode === 'login' ? 'register' : 'login');
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (photoProcessing) {
      showError('Please wait while your photo is prepared.');
      return;
    }
    showError('');
    submitButton.disabled = true;
    switchButton.disabled = true;

    try {
      if (!csrf) {
        const sessionResponse = await fetch('/api/session', { credentials: 'same-origin' });
        const session = await sessionResponse.json();
        if (!sessionResponse.ok) throw new Error(session.error || 'Unable to start a secure session.');
        if (session.authenticated) {
          window.location.replace('/');
          return;
        }
        csrf = session.csrf;
      }

      const payload = {
        email: emailInput.value.trim(),
        password: passwordInput.value
      };
      if (mode === 'register') {
        payload.displayName = nameInput.value.trim();
        payload.profilePhoto = profilePhoto || null;
      }

      const response = await fetch('/api/auth/' + (mode === 'register' ? 'register' : 'login'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not sign in. Please try again.');
      window.location.replace('/');
    } catch (error) {
      showError(error.message || 'A network error occurred. Please try again.');
      submitButton.disabled = false;
      switchButton.disabled = false;
    }
  });
})();
