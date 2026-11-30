const express = require('express');
const pool = require('../db');
const router = express.Router();
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).json({ error: 'No token provided' });

  jwt.verify(token.split(' ')[1], JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Unauthorized' });
    req.user = decoded;
    next();
  });
};

// Save and publish an invite
router.post('/publish', verifyToken, async (req, res) => {
  const { template_id, customized_data, couple_name } = req.body;
  const user_id = req.user.id;
  const username = req.user.username;

  if (!template_id || !username) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  let baseSlug = 'invite';
  let coupleNameStr = couple_name || customized_data?.coupleName || customized_data?.weddingText;
  
  // Fallback if template uses separate bride and groom fields
  if (!coupleNameStr && customized_data && customized_data['bride-name'] && customized_data['groom-name']) {
      coupleNameStr = customized_data['bride-name'] + ' & ' + customized_data['groom-name'];
  }

  if (coupleNameStr) {
    baseSlug = coupleNameStr
      .toLowerCase()
      .replace(/&/g, 'weds')
      .replace(/and/g, 'weds')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  try {
    const [existingUserInvite] = await pool.execute('SELECT id FROM published_invites WHERE user_id = ? AND template_id = ?', [user_id, template_id]);
    
    let url_slug = baseSlug;
    let isUnique = false;
    let counter = 0;
    
    while (!isUnique) {
        let testSlug = counter === 0 ? baseSlug : `${baseSlug}-${counter}`;
        const [clash] = await pool.execute('SELECT id, user_id, template_id FROM published_invites WHERE url_slug = ?', [testSlug]);
        
        if (clash.length === 0) {
            url_slug = testSlug;
            isUnique = true;
        } else {
            if (clash[0].user_id === user_id && clash[0].template_id === template_id) {
                url_slug = testSlug;
                isUnique = true;
            } else {
                counter++;
            }
        }
    }

    if (existingUserInvite.length > 0) {
      await pool.execute('UPDATE published_invites SET url_slug = ?, customized_data = ? WHERE id = ?', 
        [url_slug, JSON.stringify(customized_data), existingUserInvite[0].id]);
    } else {
      await pool.execute('INSERT INTO published_invites (user_id, template_id, url_slug, customized_data) VALUES (?, ?, ?, ?)', 
        [user_id, template_id, url_slug, JSON.stringify(customized_data)]);
    }

    res.json({ message: 'Invite published successfully!', url_slug });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error publishing invite' });
  }
});

// Get user's published invites for dashboard
router.get('/my-invites', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT p.id, p.url_slug, p.template_id, p.created_at, t.title as template_name, t.image_url
      FROM published_invites p 
      JOIN templates t ON p.template_id = t.id 
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
    `, [req.user.id]);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching invites' });
  }
});

// Get user's saved customization data for a specific template
router.get('/mine/:template_id', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT customized_data FROM published_invites 
      WHERE user_id = ? AND template_id = ?
    `, [req.user.id, req.params.template_id]);
    
    if (rows.length > 0) {
      res.json(rows[0].customized_data || {});
    } else {
      res.json({});
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching saved template data' });
  }
});

// Get all published invites for admin
router.get('/admin/all', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }
  try {
    const [rows] = await pool.execute(`
      SELECT p.id, p.url_slug, p.created_at, t.title as template_name, u.username, u.email 
      FROM published_invites p 
      JOIN templates t ON p.template_id = t.id 
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a published invite by url_slug
router.get('/:slug', async (req, res) => {
  const { slug } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT p.*, t.title, t.image_url, t.video_url, t.website_url, u.username 
      FROM published_invites p 
      JOIN templates t ON p.template_id = t.id 
      JOIN users u ON p.user_id = u.id
      WHERE p.url_slug = ?
    `, [slug]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Invite not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete an invite (Admin can delete any, User can delete their own)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      await pool.execute('DELETE FROM published_invites WHERE id = ?', [req.params.id]);
    } else {
      const [result] = await pool.execute('DELETE FROM published_invites WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
      if (result.affectedRows === 0) {
        return res.status(403).json({ error: 'Not authorized to delete this invite or it does not exist' });
      }
    }
    res.json({ message: 'Invite deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error deleting invite' });
  }
});

// Bulk delete invites
router.post('/bulk-delete', verifyToken, async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'No IDs provided' });
  
  try {
    const placeholders = ids.map(() => '?').join(',');
    if (req.user.role === 'admin') {
      await pool.execute(`DELETE FROM published_invites WHERE id IN (${placeholders})`, ids);
    } else {
      // Users can only bulk delete their own
      const params = [...ids, req.user.id];
      await pool.execute(`DELETE FROM published_invites WHERE id IN (${placeholders}) AND user_id = ?`, params);
    }
    res.json({ message: 'Invites deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error deleting invites' });
  }
});

module.exports = router;
