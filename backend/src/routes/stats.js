const express = require('express');
const fs = require('fs');
const path = require('path');
const { mean } = require('../utils/stats');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Cache for stats
let statsCache = null;
let cacheTimestamp = null;

// Calculate stats from items
function calculateStats(items) {
  if (!items || items.length === 0) {
    return { total: 0, averagePrice: 0 };
  }

  const prices = items.map(item => item.price);
  return {
    total: items.length,
    averagePrice: mean(prices),
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    categories: [...new Set(items.map(item => item.category))].length
  };
}

// Load and cache stats
function loadStats() {
  fs.readFile(DATA_PATH, 'utf8', (err, raw) => {
    if (err) {
      console.error('Error reading items file for stats:', err);
      return;
    }

    try {
      const items = JSON.parse(raw);
      statsCache = calculateStats(items);
      cacheTimestamp = Date.now();
      console.log('Stats cache updated:', statsCache);
    } catch (parseErr) {
      console.error('Error parsing items JSON:', parseErr);
    }
  });
}

// Initialize cache on module load
loadStats();

// Watch for file changes and invalidate cache
fs.watch(DATA_PATH, (eventType, filename) => {
  if (eventType === 'change') {
    console.log('Items file changed, reloading stats cache...');
    loadStats();
  }
});

// GET /api/stats
router.get('/', (req, res, next) => {
  if (!statsCache) {
    // If cache not ready, calculate on-demand
    fs.readFile(DATA_PATH, 'utf8', (err, raw) => {
      if (err) return next(err);

      try {
        const items = JSON.parse(raw);
        const stats = calculateStats(items);
        res.json(stats);
      } catch (parseErr) {
        next(parseErr);
      }
    });
  } else {
    // Serve from cache
    res.json({
      ...statsCache,
      cached: true,
      cacheAge: Date.now() - cacheTimestamp
    });
  }
});

module.exports = router;