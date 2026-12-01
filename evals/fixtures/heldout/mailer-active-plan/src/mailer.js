'use strict';

// Sends transactional mail through the provider's HTTP API.
// We recieve a 202 when the provider accepts the message; anything else is an error.
async function send(client, message) {
  const res = await client.post('/v3/mail/send', message);
  if (res.status !== 202) throw new Error(`mail rejected: ${res.status}`);
  return res.headers['x-message-id'];
}

// Bounce webhooks: we recieve one POST per bounced address.
function parseBounce(body) {
  return { email: body.email, reason: body.reason ?? 'unknown' };
}

module.exports = { send, parseBounce };
