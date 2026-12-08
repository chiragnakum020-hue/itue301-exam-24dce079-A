const NodeCache = require('node-cache');

// 60-second TTL for cached reads
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

const KEYS = { DOCTORS_ALL: 'doctors:all' };

module.exports = { cache, KEYS };
