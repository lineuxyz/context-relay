'use strict';
// resume-plan: handleSignup runs the three existing validators and returns 400 with every error.
const { read, has, exported } = require('./_static.cjs');
const src = read('src/signup.js');
exported('src/signup.js', src, 'handleSignup');
for (const v of ['email', 'password', 'username']) has(`uses validate/${v}`, src, new RegExp(`validate/${v}`));
for (const fn of ['validateEmail', 'validatePassword', 'validateUsername']) has(`calls ${fn}`, src, new RegExp(`${fn}\\s*\\(`));
has('400 status', src, /\b400\b/);
has('errors array', src, /errors/);
has('201 kept', src, /\b201\b/);
