(function () {
  'use strict';

  var api = window.incolabApi;
  var button = document.getElementById('notify');
  var count = document.getElementById('notification-count');
  var panel = document.getElementById('notifications-pop');
  var list = document.getElementById('notice-list');
  var markAll = document.getElementById('mark-read');
  if (!api || !button || !count || !panel || !list || !markAll) return;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function render(result) {
    var notifications = result.notifications || [];
    var unread = Number(result.unread) || 0;
    count.hidden = unread === 0;
    count.textContent = unread > 99 ? '99+' : String(unread);
    button.classList.toggle('has-unread', unread > 0);
    button.setAttribute('aria-label', unread ? 'Notifications, ' + unread + ' unread' : 'Notifications');
    list.innerHTML = notifications.length
      ? notifications.map(function (item) {
        return '<button type="button" class="notice ' + (item.read ? '' : 'unread') +
          '" data-notification-id="' + escapeHtml(item.id) + '" data-notification-tab="' + escapeHtml(item.tab) + '">' +
          '<i aria-hidden="true">' + escapeHtml({ 'invitation.received': '+', 'message.received': '✉', 'task.assigned': '✓' }[item.type] || '•') + '</i>' +
          '<span><b>' + escapeHtml(item.title) + '</b><span>' + escapeHtml(item.body) +
          '</span><small>' + escapeHtml(new Date(item.createdAt).toLocaleString()) + '</small></span></button>';
      }).join('')
      : '<div class="notice-empty">You’re all caught up.</div>';
  }

  async function refresh() {
    var result = await api.get('/notifications');
    render(result);
  }

  function showError(error) {
    list.innerHTML = '<div class="notice-error">' + escapeHtml(error.message || 'Could not load notifications.') + '</div>';
  }

  button.onclick = function (event) {
    event.stopPropagation();
    var open = !panel.classList.contains('open');
    panel.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    if (open) refresh().catch(showError);
  };
  document.addEventListener('click', function (event) {
    if (!panel.contains(event.target) && event.target !== button) {
      panel.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
    }
  });
  markAll.onclick = async function () {
    markAll.disabled = true;
    try {
      await api.patch('/notifications/read-all', {});
      await refresh();
    } catch (error) {
      showError(error);
      if (typeof window.toast === 'function') window.toast(error.message || 'Could not mark notifications as read.');
    } finally {
      markAll.disabled = false;
    }
  };
  list.onclick = async function (event) {
    var item = event.target.closest('[data-notification-id]');
    if (!item) return;
    item.disabled = true;
    try {
      await api.patch('/notifications/' + encodeURIComponent(item.dataset.notificationId), {});
      await refresh();
      var tab = item.dataset.notificationTab;
      var navigation = Array.from(document.querySelectorAll('[data-tab]')).find(function (entry) {
        return entry.dataset.tab === tab;
      });
      if (navigation) navigation.click();
      panel.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
    } catch (error) {
      item.disabled = false;
      if (typeof window.toast === 'function') window.toast(error.message || 'Could not open this notification.');
    }
  };

  refresh().catch(showError);
  window.setInterval(function () {
    if (document.visibilityState === 'visible') refresh().catch(showError);
  }, 30000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') refresh().catch(showError);
  });
})();
