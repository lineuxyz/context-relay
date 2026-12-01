'use strict';

// "2026-03-05T14:00:00Z" -> "14:00"
function formatTime(iso) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(iso));
}

module.exports = { formatTime };
