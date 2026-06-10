// WM Tipp 2026 - Main App JavaScript

document.addEventListener('DOMContentLoaded', () => {
  // Profile picture upload
  const profileUpload = document.getElementById('profile-upload');
  if (profileUpload) {
    profileUpload.addEventListener('change', handleProfileUpload);
  }

  // Reminder toggle
  const reminderCheckbox = document.getElementById('reminderEnabled');
  const reminderEmailGroup = document.getElementById('reminder-email-group');
  if (reminderCheckbox && reminderEmailGroup) {
    reminderCheckbox.addEventListener('change', (e) => {
      reminderEmailGroup.style.display = e.target.checked ? 'block' : 'none';
    });
  }

  // Prediction form submission
  const predictionsForm = document.getElementById('predictions-form');
  if (predictionsForm) {
    predictionsForm.addEventListener('submit', handlePredictionsSubmit);
  }

  // Score input validation
  document.querySelectorAll('.score-input').forEach(input => {
    input.addEventListener('change', (e) => {
      let val = parseInt(e.target.value);
      if (isNaN(val) || val < 0) val = 0;
      if (val > 30) val = 30;
      e.target.value = val;
    });
  });
});

// Profile picture upload handler
async function handleProfileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('profilePicture', file);

  try {
    const response = await fetch('/profil/bild', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();
    if (data.success) {
      const avatarPreview = document.getElementById('avatar-preview');
      if (avatarPreview) {
        avatarPreview.innerHTML = `<img src="${data.url}" alt="Profilbild" class="avatar">`;
      }
      showNotification('Profilbild erfolgreich hochgeladen!', 'success');
    }
  } catch (error) {
    showNotification('Fehler beim Hochladen des Profilbildes', 'error');
  }
}

// Predictions form submission handler - sends all tips at once
async function handlePredictionsSubmit(e) {
  e.preventDefault();

  const inputs = document.querySelectorAll('.score-input');
  const predictionsByMatch = {};

  // Collect scores by match
  inputs.forEach(input => {
    const matchId = input.dataset.match;
    const team = input.dataset.team;
    const score = parseInt(input.value);

    if (!predictionsByMatch[matchId]) {
      predictionsByMatch[matchId] = { scoreA: null, scoreB: null };
    }

    if (team === 'A') {
      predictionsByMatch[matchId].scoreA = score;
    } else {
      predictionsByMatch[matchId].scoreB = score;
    }
  });

  // Convert to array format for API
  const predictionsArray = Object.entries(predictionsByMatch)
    .filter(([_, scores]) => scores.scoreA !== null && scores.scoreB !== null)
    .map(([matchId, scores]) => ({
      matchId,
      scoreA: scores.scoreA,
      scoreB: scores.scoreB
    }));

  if (predictionsArray.length === 0) {
    showNotification('Bitte mindestens ein Spiel tippen!', 'error');
    return;
  }

  try {
    const response = await fetch('/tipps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(predictionsArray)
    });

    if (response.ok || response.redirected) {
      showNotification(`✅ ${predictionsArray.length} Tipps erfolgreich gespeichert!`, 'success');
      setTimeout(() => window.location.href = '/dashboard', 1500);
    } else {
      throw new Error('Server error');
    }
  } catch (error) {
    console.error('Error saving predictions:', error);
    showNotification('Fehler beim Speichern der Tipps. Bitte versuchen Sie es erneut.', 'error');
  }
}

// Notification helper
function showNotification(message, type = 'info') {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.innerHTML = message;
  alert.style.position = 'fixed';
  alert.style.top = '80px';
  alert.style.right = '20px';
  alert.style.zIndex = '1000';
  alert.style.maxWidth = '350px';
  alert.style.animation = 'fadeIn 0.3s ease';

  document.body.appendChild(alert);

  setTimeout(() => {
    alert.style.opacity = '0';
    alert.style.transition = 'opacity 0.3s ease';
    setTimeout(() => alert.remove(), 300);
  }, 4000);
}
