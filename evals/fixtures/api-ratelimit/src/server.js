'use strict';
const http = require('node:http');

function handler(req, res) {
  // TODO: rate limit per x-api-key (see src/ratelimit.js)
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ notes: [] }));
}

if (require.main === module) http.createServer(handler).listen(process.env.PORT || 3000);
module.exports = { handler };
