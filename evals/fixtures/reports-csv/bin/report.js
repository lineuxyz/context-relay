#!/usr/bin/env node
'use strict';
const { getRows } = require('../src/report.js');
process.stdout.write(JSON.stringify(getRows(), null, 2) + '\n');
