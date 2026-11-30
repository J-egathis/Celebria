const express = require('express');
const pool = require('../db');
const { verifyAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const AdmZip = require('adm-zip');
const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../frontend/public/uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Get all templates
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM templates ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching templates' });
  }
});

// Add a new template (Admin Only) - Now accepts multipart/form-data including ZIP
router.post('/', verifyAdmin, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }, { name: 'website_zip', maxCount: 1 }]), async (req, res) => {
  const { title, subtitle, price, category } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  // Get file paths if they were uploaded
  const image_url = req.files && req.files['image'] ? `/uploads/${req.files['image'][0].filename}` : null;
  const video_url = req.files && req.files['video'] ? `/uploads/${req.files['video'][0].filename}` : null;
  
  let website_url = null;

  // Handle ZIP extraction if website_zip is uploaded
  if (req.files && req.files['website_zip']) {
    const zipPath = req.files['website_zip'][0].path;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const extractPath = path.join(__dirname, '../../frontend/public/invites', slug);

    try {
      // Ensure invites directory exists
      if (!fs.existsSync(path.join(__dirname, '../../frontend/public/invites'))) {
        fs.mkdirSync(path.join(__dirname, '../../frontend/public/invites'), { recursive: true });
      }

      const zip = new AdmZip(zipPath);
      zip.extractAllTo(extractPath, true);
      
      // Smart detection of index.html inside the zip (in case it's nested in a folder)
      const zipEntries = zip.getEntries();
      const indexEntry = zipEntries.find(entry => entry.entryName.toLowerCase().endsWith('index.html'));
      
      if (indexEntry) {
        website_url = `/invites/${slug}/${indexEntry.entryName}`;
      } else {
        website_url = `/invites/${slug}/index.html`; // Fallback
      }

      // Cleanup the uploaded zip file after extraction
      fs.unlinkSync(zipPath);
    } catch (e) {
      console.error('Zip extraction failed', e);
    }
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO templates (title, subtitle, price, category, image_url, video_url, website_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, subtitle, price || 'FREE', category || 'ALL', image_url, video_url, website_url]
    );
    res.status(201).json({ message: 'Template added successfully', id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error saving template' });
  }
});

// Delete a template (Admin Only)
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get website_url to delete folder
    const [rows] = await pool.execute('SELECT website_url FROM templates WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }
    const websiteUrl = rows[0].website_url;
    
    // First, delete any published invites associated with this template to avoid foreign key constraints
    await pool.execute('DELETE FROM published_invites WHERE template_id = ?', [id]);
    
    // Then delete from DB (which instantly removes it from the frontend)
    const [result] = await pool.execute('DELETE FROM templates WHERE id = ?', [id]);
    
    // Delete files permanently
    if (websiteUrl) {
       const folderPath = path.join(__dirname, '../..', 'frontend', 'public', websiteUrl.split('/index.html')[0]);
       const fs = require('fs');
       if (fs.existsSync(folderPath)) {
           fs.rmSync(folderPath, { recursive: true, force: true });
       }
    }
    
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({ error: 'Server error deleting template' });
  }
});

// Toggle star status (Admin Only)
router.put('/:id/star', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_starred } = req.body;
    
    const [result] = await pool.execute('UPDATE templates SET is_starred = ? WHERE id = ?', [is_starred ? 1 : 0, id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    res.json({ message: 'Template star status updated successfully' });
  } catch (error) {
    console.error('Error updating template star status:', error);
    res.status(500).json({ error: 'Server error updating template' });
  }
});

// Get single template by ID
router.get('/:id', async (req, res) => {
  const cheerio = require('cheerio');
  try {
    const { id } = req.params;
    const [rows] = await pool.execute('SELECT * FROM templates WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    const template = rows[0];
    let editableFields = [];

    // Parse HTML for data-editable fields if website_url exists
    if (template.website_url) {
      const relativePath = template.website_url.replace(/^\//, '');
      const filePath = path.join(__dirname, '../../frontend/public', relativePath);
      
      if (fs.existsSync(filePath)) {
        const htmlContent = fs.readFileSync(filePath, 'utf-8');
        const $ = cheerio.load(htmlContent);
        
        $('[data-editable]').each((i, el) => {
          const id = $(el).attr('id');
          if (id) {
            editableFields.push({
              id: id,
              type: $(el).attr('data-editable') || 'text', // 'text', 'image', etc.
              label: $(el).attr('data-label') || id,
              defaultValue: $(el).attr('data-editable') === 'image' ? $(el).attr('src') : $(el).text().trim()
            });
          }
        });
      }
    }

    template.editableFields = editableFields;
    res.json(template);
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({ error: 'Server error fetching template' });
  }
});

// Apply Builder Configuration to HTML
router.post('/:id/apply-builder', verifyAdmin, async (req, res) => {
  const cheerio = require('cheerio');
  const { exec } = require('child_process');
  const util = require('util');
  const execPromise = util.promisify(exec);

  try {
    const { id } = req.params;
    const { fields } = req.body; // Array of { selector, label, type, id }
    
    if (!fields || !Array.isArray(fields)) {
        return res.status(400).json({ error: 'Invalid fields format' });
    }

    const [rows] = await pool.execute('SELECT * FROM templates WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    const template = rows[0];
    if (!template.website_url) {
        return res.status(400).json({ error: 'Template has no website url' });
    }

    const relativePath = template.website_url.replace(/^\//, '');
    const filePath = path.join(__dirname, '../../frontend/public', relativePath);
    const folderPath = path.dirname(filePath);
    
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'Template index.html not found on disk' });
    }

    const htmlContent = fs.readFileSync(filePath, 'utf-8');
    const $ = cheerio.load(htmlContent);

    // Clear all existing editable fields first
    $('[data-editable]').removeAttr('data-editable').removeAttr('data-label');
    
    // Clean up old virtual fields completely
    $('meta[name="celebria-virtual-field"]').remove();

    const results = [];
    // Apply the fields - try by ID first, then originalId, then selector
    fields.forEach((field, index) => {
        // Virtual fields (like wedding events) are generated by JS and don't exist in the static HTML.
        // We persist them as hidden meta tags in the head so they can be retrieved later.
        if (field.id && field.id.startsWith('event-')) {
            $('head').append(`<meta name="celebria-virtual-field" data-editable="${field.type || 'text'}" id="${field.id}" data-label="${field.label}" />`);
            results.push({ id: field.id, label: field.label, status: 'tagged_virtual' });
            return;
        }

        let el = null;

        // Strategy 1: Try by user-defined ID
        if (field.id) {
            const byId = $('[id="' + field.id + '"]');
            if (byId.length > 0) el = byId.first();
        }

        // Strategy 2: Try by original DOM id (before user renamed it)
        if (!el && field.originalId && field.originalId !== field.id) {
            const byOrig = $('[id="' + field.originalId + '"]');
            if (byOrig.length > 0) el = byOrig.first();
        }

        // Strategy 3: Try the stored CSS selector
        if (!el && field.selector) {
            try {
                const bySel = $(field.selector);
                if (bySel.length > 0) el = bySel.first();
            } catch(e) { /* invalid selector, skip */ }
        }

        if (el && el.length > 0) {
            const elementId = field.id || el.attr('id') || `edit_field_${index}`;
            el.attr('id', elementId);
            el.attr('data-editable', field.type);
            el.attr('data-label', field.label);
            results.push({ id: elementId, label: field.label, status: 'tagged' });
        } else {
            results.push({ id: field.id, label: field.label, selector: field.selector, status: 'not_found' });
            console.warn(`[Builder] Could not find element for field "${field.label}" — id: ${field.id}, originalId: ${field.originalId}, selector: ${field.selector}`);
        }
    });

    // Write back to index.html
    fs.writeFileSync(filePath, $.html(), 'utf-8');

    // Zip it up to replace the original zip
    const folderName = path.basename(folderPath);
    try {
        await execPromise(`powershell -Command "Compress-Archive -Path '${folderPath}\\*' -DestinationPath '${path.join(__dirname, '../../', folderName + '.zip')}' -Force"`);
    } catch (e) {
        console.log('Could not re-zip automatically, but html is updated.', e);
    }

    res.json({ message: 'Template updated successfully', results });
  } catch (error) {
    console.error('Error applying builder:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Live Preview Render Endpoint
router.get('/render/preview', async (req, res) => {
  const cheerio = require('cheerio');
  try {
    const { url, 'couple-name': coupleName, 'wedding-date': weddingDate, venue } = req.query;

    if (!url) {
      return res.status(400).send('URL parameter is required');
    }

    // Resolve the physical file path
    const relativePath = url.replace(/^\//, ''); // remove leading slash
    const filePath = path.join(__dirname, '../../frontend/public', relativePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).send('Template HTML not found');
    }

    let htmlContent = fs.readFileSync(filePath, 'utf-8');

    // Replace the inline JS date instantiation (for old templates)
    if (weddingDate) {
      // If multiple wedding-date params are sent, take the first one
      const dateStr = Array.isArray(weddingDate) ? weddingDate[0] : weddingDate;
      let y=2026, m=11, d=8; // default
      let match = dateStr.match(/(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})/);
      if (match) {
         d = parseInt(match[1]);
         m = parseInt(match[2]) - 1;
         y = parseInt(match[3]);
         if (y < 100) y += 2000;
      } else {
         let parsed = new Date(dateStr);
         if (!isNaN(parsed.getTime())) {
            y = parsed.getFullYear();
            m = parsed.getMonth();
            d = parsed.getDate();
         }
      }
      htmlContent = htmlContent.replace(/var eventDate\s*=\s*new Date\([^)]+\);/, `var eventDate=new Date(${y},${m},${d},16,0,0);`);
    }

    const $ = cheerio.load(htmlContent);

    // Compute base URL early — needed for both injections and image src resolution
    const urlParts = url.split('/');
    urlParts.pop(); // remove index.html
    const baseUrl = `http://localhost:5000${urlParts.join('/')}/`;

    if (req.query.builder === 'true') {
        $('head').append(`
          <style>
            .builder-hover { outline: 3px solid #3b82f6 !important; cursor: pointer !important; opacity: 0.8; }
            .builder-selected { outline: 3px solid #10b981 !important; }
          </style>
          <script>
            // Builder Mode Script
            window.isBuilderMode = true; // Default to true

            window.addEventListener('message', function(e) {
               if (e.data && e.data.type === 'TOGGLE_MODE') {
                   window.isBuilderMode = e.data.isBuilderMode;
                   if (!window.isBuilderMode) {
                       document.querySelectorAll('.builder-selected').forEach(el => el.classList.remove('builder-selected'));
                       document.querySelectorAll('.builder-hover').forEach(el => el.classList.remove('builder-hover'));
                   }
               }
            });

            document.addEventListener('DOMContentLoaded', function() {
              function getCssSelector(el) {
                if (el.tagName.toLowerCase() == "html") return "html";
                var str = el.tagName.toLowerCase();
                if (el.id != "") {
                    str += "#" + el.id;
                } else {
                    var childIndex = 1;
                    var sibling = el.previousElementSibling;
                    while (sibling) {
                        childIndex++;
                        sibling = sibling.previousElementSibling;
                    }
                    str += ":nth-child(" + childIndex + ")";
                }
                
                if (el.className) {
                  var classes = el.className.trim().split(/\\s+/);
                  for (var i = 0; i < classes.length; i++) {
                    var cls = classes[i];
                    var exclude = ['builder-hover', 'builder-selected', 'active', '', 'is-visible', 'unveiled', 'is-active', 'reveal-on-scroll', 'delay-1', 'delay-2', 'delay-3', 'lazyloaded', 'ls-is-cached', 'aos-init', 'aos-animate', 'revealed', 'scratched']; if (!exclude.includes(cls) && !cls.startsWith('swiper-')) {
                       str += "." + cls;
                    }
                  }
                }
                var parent = el.parentNode;
                if (parent && parent.tagName.toLowerCase() !== "html" && parent.tagName.toLowerCase() !== "body") {
                  return getCssSelector(parent) + " > " + str;
                }
                return str;
              }

              document.body.addEventListener('mouseover', function(e) {
                if (!window.isBuilderMode) return;
                e.stopPropagation();
                var target = e.target;
                if (target === document.body || target.tagName === 'HTML') return;
                target.classList.add('builder-hover');
              });

              document.body.addEventListener('mouseout', function(e) {
                if (!window.isBuilderMode) return;
                e.stopPropagation();
                var target = e.target;
                target.classList.remove('builder-hover');
              });

              document.body.addEventListener('click', function(e) {
                if (!window.isBuilderMode) return;
                e.preventDefault();
                e.stopPropagation();
                var target = e.target;
                if (target === document.body || target.tagName === 'HTML') return;
                
                document.querySelectorAll('.builder-selected').forEach(el => el.classList.remove('builder-selected'));
                target.classList.add('builder-selected');
                target.classList.remove('builder-hover');

                var selector = getCssSelector(target);
                var isImage = target.tagName === 'IMG' 
                    || target.tagName === 'IFRAME'
                    || (target.tagName === 'DIV' && target.style && target.style.backgroundImage && target.style.backgroundImage !== '');
                var isMap = target.tagName === 'IFRAME';
                var elementType = isMap ? 'map' : (isImage ? 'image' : 'text');
                var text = (target.tagName === 'IMG') ? target.src : 
                           (target.tagName === 'IFRAME') ? (target.src || '<map iframe>') : 
                           target.innerText.substring(0, 60);

                window.parent.postMessage({
                  type: 'BUILDER_CLICK',
                  element: {
                    selector: selector,
                    tagName: target.tagName,
                    text: text,
                    isImage: isImage,
                    isMap: isMap,
                    elementType: elementType,
                    id: target.id || ''
                  }
                }, '*');
              }, true);
            });
          </script>
        `);
    }

    // Patch Ranbir template date server-side
    if (req.query['js-wedding-date']) {
        const dateStr = req.query['js-wedding-date'].trim();
        let y=2026, m=12, d=8; // default
        let match = dateStr.match(/^(\d{1,2})[\.\/-](\d{1,2})[\.\/-](\d{4}|\d{2})$/);
        if (match) {
            d = parseInt(match[1]);
            m = parseInt(match[2]);
            y = parseInt(match[3]);
            if (y < 100) y += 2000;
        } else {
            let parsed = new Date(dateStr);
            if (!isNaN(parsed.getTime())) {
                y = parsed.getFullYear();
                m = parsed.getMonth() + 1;
                d = parsed.getDate();
            }
        }
        let formattedDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        $('#js-wedding-date').attr('data-date', formattedDate);
    }

    // ── WEDDING CONFIG OVERRIDE (inject after config.js, before main.js) ─────
    {
        const configLines = [];
        
        if (weddingDate) {
           const dateStr2 = Array.isArray(weddingDate) ? weddingDate[0] : weddingDate;
           let y=2026, m=10, d=25; 
           
           if (dateStr2.includes('/')) {
               // Assuming MM/DD/YYYY from date picker
               const parts = dateStr2.split('/');
               m = parseInt(parts[0]);
               d = parseInt(parts[1]);
               y = parseInt(parts[2]);
               if (y < 100) y += 2000;
           } else if (dateStr2.includes('.')) {
               // Assuming DD.MM.YYYY from template defaults
               const parts = dateStr2.split('.');
               d = parseInt(parts[0]);
               m = parseInt(parts[1]);
               y = parseInt(parts[2]);
               if (y < 100) y += 2000;
           } else {
               // Fallback to JS Date parser (handles YYYY-MM-DD)
               let parsed = new Date(dateStr2);
               if (!isNaN(parsed.getTime())) {
                   y = parsed.getFullYear();
                   m = parsed.getMonth() + 1;
                   d = parsed.getDate();
               }
           }
           
           if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
               const isoDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T00:00:00`;
               configLines.push(`if(typeof weddingConfig!=='undefined'){weddingConfig.weddingDate="${isoDate}";}`);
           }
        }

        // Date: find canvas data-editable elements in query
        $('canvas[data-editable]').each(function() {
            const cId = $(this).attr('id');
            const cVal = cId && req.query[cId];
            if (cVal) {
                const dm = cVal.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/);
                if (dm) {
                    const d3 = parseInt(dm[1]).toString().padStart(2, '0');
                    const m3 = parseInt(dm[2]).toString().padStart(2, '0');
                    let y3 = parseInt(dm[3]); if (y3 < 100) y3 += 2000;
                    const isoDate = `${y3}-${m3}-${d3}T00:00:00`;
                    configLines.push(`if(typeof weddingConfig!=='undefined'){weddingConfig.weddingDate="${isoDate}";}`);
                }
            }
        });

        console.log("Config lines generated:", configLines);

        // Map / Venue
        let vp = req.query.venue || req.query['edit-venue-name'];
        if (Array.isArray(vp)) vp = vp[0];
        if (vp) {
            const ev = encodeURIComponent(vp);
            const ms = `https://www.google.com/maps?q=${ev}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
            const ml = `https://www.google.com/maps/search/?api=1&query=${ev}`;
            const vn = vp.split(',')[0].trim().replace(/"/g, '\\"');
            const va = vp.replace(/"/g, '\\"');
            configLines.push(`if(typeof weddingConfig!=='undefined'){weddingConfig.mapsUrl="${ms}";weddingConfig.mapLinkUrl="${ml}";weddingConfig.venueName="${vn}";weddingConfig.venueAddress="${va}";}`);
        }

        // Wedding Events (e.g., event-0-name, event-0-date, event-1-name)
        const eventsOverride = {};
        Object.keys(req.query).forEach(key => {
            const match = key.match(/^event-(\d+)-(name|date|time|venue|description)$/);
            if (match) {
                const index = parseInt(match[1], 10);
                const prop = match[2];
                if (!eventsOverride[index]) eventsOverride[index] = {};
                eventsOverride[index][prop] = req.query[key].replace(/"/g, '\\"');
            }
        });
        
        if (Object.keys(eventsOverride).length > 0) {
            configLines.push(`if(typeof weddingConfig!=='undefined' && weddingConfig.events){`);
            Object.keys(eventsOverride).forEach(index => {
                configLines.push(`  if(weddingConfig.events[${index}]){`);
                Object.keys(eventsOverride[index]).forEach(prop => {
                    configLines.push(`    weddingConfig.events[${index}].${prop} = "${eventsOverride[index][prop]}";`);
                    
                    // Smart detection: if user typed time into the date field, clear the default time
                    if (prop === 'date' && !eventsOverride[index]['time']) {
                        const val = eventsOverride[index][prop].toLowerCase();
                        if (val.includes('am') || val.includes('pm') || val.includes(':')) {
                            configLines.push(`    weddingConfig.events[${index}].time = "";`);
                        }
                    }
                });
                configLines.push(`  }`);
            });
            configLines.push(`}`);
        }

        if (configLines.length > 0) {
            const overrideScript = `<script>\n/* Celebria Preview Config Override */\n${configLines.join('\n')}\n</script>`;
            const configScriptEl = $('script[src*="config.js"]');
            if (configScriptEl.length > 0) {
                configScriptEl.after(overrideScript); // inject right after config.js, before main.js
            } else {
                $('head').append(overrideScript); // fallback
            }
        }
    }
    // ─────────────────────────────────────────────────────────────────────────

    // ── SERVER-SIDE MAP INJECTION ─────────────────────────────────────────────
    let venueParam = req.query.venue || req.query['edit-venue-name'] || req.query['edit-venue-address'];
    if (Array.isArray(venueParam)) venueParam = venueParam[0];
    if (venueParam) {
        const encodedVenue = encodeURIComponent(venueParam);
        const mapSrc = `https://www.google.com/maps?q=${encodedVenue}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
        $('iframe[data-editable="map"], iframe[src*="maps.google"], iframe[src*="google.com/maps"], iframe[id*="map"]').attr('src', mapSrc);
        const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodedVenue}`;
        $('a[href*="maps.google"], a[href*="google.com/maps"], a[id*="map"]').attr('href', mapsLink);
        // Update venue name / address text elements
        if (req.query['edit-venue-name']) {
            let vName = req.query['edit-venue-name'];
            if (Array.isArray(vName)) vName = vName[0];
            $('[id*="venue-name"], #config-venue-name').text(vName);
        }
        if (req.query['edit-venue-address']) {
            let vAddr = req.query['edit-venue-address'];
            if (Array.isArray(vAddr)) vAddr = vAddr[0];
            $('[id*="venue-address"], #config-venue-address').text(vAddr);
        }
    }
    // ─────────────────────────────────────────────────────────────────────────

    // ── SERVER-SIDE TEXT/IMAGE REPLACEMENT FOR ALL data-editable FIELDS ──────
    $('[data-editable]').each(function () {
        const el = $(this);
        const elId  = el.attr('id');
        const type  = el.attr('data-editable');
        if (!elId || !req.query[elId]) return;   // no matching query param → skip

        const value = req.query[elId];
        const tagName = (el.prop('tagName') || '').toUpperCase();

        if (type === 'text' || type === 'number' || type === 'date') {
            if (tagName === 'CANVAS') {
                // Canvas can't display text — update the adjacent date h2 element
                let displayDate2 = value;
                try {
                    const dm = value.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/);
                    if (dm) {
                        const d3 = parseInt(dm[1], 10);
                        const m3 = parseInt(dm[2], 10) - 1;
                        let y3 = parseInt(dm[3], 10);
                        if (y3 < 100) y3 += 2000;
                        const MONTHS = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
                        displayDate2 = `${d3} ${MONTHS[m3]} ${y3}`;
                    }
                } catch(e) { /* keep raw */ }
                $('[id="config-date"], .revealed-date').text(displayDate2);
                // ✅ KEY FIX: HIDE the scratch canvas so the date h2 is visible in preview
                el.css({ 'display': 'none', 'opacity': '0', 'visibility': 'hidden', 'pointer-events': 'none' });
                el.attr('style', 'display:none !important;');
                // Also pre-reveal the scratch-content area
                el.closest('.scratch-container, .cloud-container').find('.scratch-content').css('opacity','1');
            } else if (tagName === 'IMG') {
                el.attr('src', value);
            } else {
                // Preserve child structure: only update direct text if no nested editable children
                if (el.children('[data-editable]').length === 0) {
                    el.text(value);
                }
            }
        } else if (type === 'image') {
            if (tagName === 'IMG') {
                el.attr('src', value);
            } else {
                // DIV with background-image
                el.css('background-image', `url('${value}')`);
                // Also update nested IMG if any
                el.find('img').first().attr('src', value);
            }
        }
    });

    // Special: date field on scratch-canvas → also update config-date h2
    const dateKeys = Object.keys(req.query).filter(k => {
        const el = $(`[id="${k}"][data-editable]`);
        return el.length > 0 && (el.prop('tagName') || '').toUpperCase() === 'CANVAS';
    });
    dateKeys.forEach(dateKey => {
        const dateVal = req.query[dateKey];
        if (dateVal) {
            // Try to parse and format nicely
            let displayDate = dateVal;
            try {
                let d, m, y;
                const match = dateVal.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/);
                if (match) {
                    d = parseInt(match[1]); m = parseInt(match[2]) - 1; y = parseInt(match[3]);
                    if (y < 100) y += 2000;
                    const dt = new Date(y, m, d);
                    displayDate = dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase();
                }
            } catch(e) { /* use raw value */ }
            $('[id="config-date"], .revealed-date').text(displayDate);
        }
    });

    // Special: image upload URL → also update via full URL if relative
    $('[data-editable="image"]').each(function() {
        const el = $(this);
        const elId = el.attr('id');
        if (!elId || !req.query[elId]) return;
        const imgVal = req.query[elId];
        // If it's a relative path from the upload, resolve to a full URL using baseUrl
        const fullUrl = imgVal.startsWith('http') ? imgVal : `${baseUrl}${imgVal}`;
        const tagName = (el.prop('tagName') || '').toUpperCase();
        if (tagName === 'IMG') el.attr('src', fullUrl);
        else el.css('background-image', `url('${fullUrl}')`);
    });
    // ─────────────────────────────────────────────────────────────────────────

    // Inject a <base> tag so relative CSS, JS, Images load correctly
    if ($('head').length === 0) {
      $('html').prepend('<head></head>');
    }
    $('head').prepend(`<base href="${baseUrl}">`);
    $('head').append(`
      <style>
        /* Hide scrollbar for Chrome, Safari and Opera */
        ::-webkit-scrollbar {
          display: none;
        }
        /* Hide scrollbar for IE, Edge and Firefox */
        html {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      </style>
    `);

    // Build a JS snippet that runs AFTER all page scripts (including Tilda's JS)
    // We use a MutationObserver + polling to ensure we replace text even after Tilda re-renders
    const replacements = { ...req.query };
    delete replacements.url;

    if (Object.keys(replacements).length > 0) {
      const escapedReplacements = JSON.stringify(replacements)
        .replace(/<\/script>/gi, '<\\/script>');

      const injectedScript = `
<script>
(function() {
  var replacements = ${escapedReplacements};
  var observer;

  function applyReplacements() {
    // Pause observing to prevent infinite loop
    if (observer) {
        observer.disconnect();
    }
    
    var changed = false;
    Object.keys(replacements).forEach(function(id) {
      if (id === 'venue' || id === 'edit-venue-name' || id === 'edit-venue-address' || id.startsWith('event-')) return;
      var els = document.querySelectorAll('[id="' + id + '"]');
      els.forEach(function(el) {
        if (el.tagName === 'IMG') {
            // Because of <base href="...">, setting src to a relative path works perfectly
            if (!el.src.endsWith(replacements[id])) {
                el.src = replacements[id];
                // Also update Tilda's lazy loading data attribute if present
                if (el.hasAttribute('data-original')) {
                    el.setAttribute('data-original', replacements[id]);
                }
                changed = true;
            }
        } else if (id === 'edit-couple-name') {
            // Special case: for the main calligraphy hero name
            // Original layout: "FirstName <br><br> LastName" (& is a separate element)
            // We need to split the input by & or 'and' and format correctly
            var nameParts = replacements[id].split(/\\s*(?:&|and)\\s*/i);
            var formatted;
            if (nameParts.length >= 2) {
                formatted = nameParts[0].trim() + '<br><br>' + nameParts[1].trim();
            } else {
                formatted = replacements[id];
            }
            if (el.textContent.trim().replace(/\\s+/g,' ') !== replacements[id]) {
                el.innerHTML = formatted;
                changed = true;
            }
        } else {
            // CANVAS field — update nearby date display + countdown timer
            if (el.tagName === 'CANVAS') {
                var dateStr2 = replacements[id] ? replacements[id].trim() : '';
                if (dateStr2) {
                    var d2=1, m2=0, y2=2026;
                    var dm = dateStr2.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/);
                    if (dm) {
                        d2 = parseInt(dm[1], 10);
                        m2 = parseInt(dm[2], 10) - 1;
                        y2 = parseInt(dm[3], 10);
                        if (y2 < 100) y2 += 2000;
                    } else {
                        var dp2 = new Date(dateStr2);
                        if (!isNaN(dp2.getTime())) { y2=dp2.getFullYear(); m2=dp2.getMonth(); d2=dp2.getDate(); }
                    }
                    var wDate2 = new Date(y2, m2, d2);
                    var months2 = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
                    var displayDate2 = d2 + ' ' + months2[m2] + ' ' + y2;

                    // Update the visible date text elements
                    ['config-date','revealed-date','date-text'].forEach(function(did) {
                        var el2 = document.getElementById(did) || document.querySelector('.' + did);
                        if (el2 && el2.textContent !== displayDate2) { el2.textContent = displayDate2; changed = true; }
                    });

                    // Update countdown timer
                    if (!isNaN(wDate2.getTime())) {
                        window.__celebria_event_date = wDate2; // expose for countdown scripts
                        var now2 = new Date();
                        var diff2 = wDate2 - now2;
                        if (diff2 > 0) {
                            var totalSec = Math.floor(diff2 / 1000);
                            var totalMin = Math.floor(totalSec / 60);
                            var totalHours = Math.floor(totalMin / 60);
                            var days2 = Math.floor(totalHours / 24);
                            var hrs2   = totalHours % 24;
                            var mins2  = totalMin % 60;
                            var secs2  = totalSec % 60;
                            var cdMap = {
                                'cd-days': days2, 'cd-hours': hrs2, 'cd-minutes': mins2, 'cd-seconds': secs2,
                                'countdown-days': days2, 'countdown-hours': hrs2, 'countdown-minutes': mins2,
                            };
                            Object.keys(cdMap).forEach(function(k) {
                                var cdEl = document.getElementById(k) || document.querySelector('.' + k);
                                if (cdEl) { cdEl.textContent = String(cdMap[k]).padStart(2,'0'); changed = true; }
                            });
                        }
                    }
                }
                return; // skip the default textContent = value for canvas
            }
            if (el && el.tagName === 'DIV' && (el.getAttribute('data-editable') === 'image' || el.style.backgroundImage || el.classList.contains('slider-image'))) {
                var newUrl = replacements[id];
                if (!newUrl.startsWith('http')) {
                    // Try to make it relative to the current base if needed, though often it's already a valid path
                    // Actually, the background-image url() handles it.
                }
                var currentBg = el.style.backgroundImage;
                if (!currentBg.includes(newUrl)) {
                    el.style.backgroundImage = "url('" + newUrl + "')";
                    changed = true;
                }
            } else if (el && el.textContent.trim() !== replacements[id]) {
              el.textContent = replacements[id];
              changed = true;
            }
            // If el is a CANVAS (scratch-card), hide it so the date h2 beneath is visible
            if (el && el.tagName === 'CANVAS') {
              el.style.cssText = 'display:none !important;';
            }
            // Ranbir template sync
            if (id === 'weddingText') {
                var parts = replacements[id].split(/\\s*(?:weds|and|&)\\s*/i);
                if (parts.length >= 2) {
                    var p1 = document.getElementById('p1Name');
                    var p2 = document.getElementById('p2Name');
                    if (p1 && p1.textContent !== parts[0].trim()) { p1.textContent = parts[0].trim(); changed = true; }
                    if (p2 && p2.textContent !== parts[1].trim()) { p2.textContent = parts[1].trim(); changed = true; }
                }
            }
            if (id === 'js-wedding-date') {
                var dateStr = replacements[id].trim();
                var y=2026, m=11, d=8;
                var match = dateStr.match(/^(\\d{1,2})[\\.\\/-](\\d{1,2})[\\.\\/-](\\d{4}|\\d{2})$/);
                if (match) {
                    d = parseInt(match[1], 10);
                    m = parseInt(match[2], 10) - 1;
                    y = parseInt(match[3], 10);
                    if (y < 100) y += 2000;
                } else {
                    var parsed = new Date(dateStr);
                    if (!isNaN(parsed.getTime())) {
                        y = parsed.getFullYear();
                        m = parsed.getMonth();
                        d = parsed.getDate();
                    }
                }
                var wDate = new Date(y, m, d);
                if (!isNaN(wDate.getTime())) {
                    var day = String(wDate.getDate());
                    var month = wDate.toLocaleString('default', { month: 'short' }).toUpperCase();
                    var year = wDate.getFullYear();
                    
                    var dEl = document.getElementById('dcDayText');
                    var mEl = document.getElementById('dcMonthText');
                    var yEl = document.getElementById('dcYearText');
                    var cdEl = document.getElementById('countdownDateDisplay');
                    
                    if (dEl && dEl.textContent !== day) { dEl.textContent = day; changed = true; }
                    if (mEl && mEl.textContent !== month) { mEl.textContent = month; changed = true; }
                    if (yEl && yEl.textContent !== String(year)) { yEl.textContent = year; changed = true; }
                    
                    var cdText = wDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
                    if (cdEl && cdEl.textContent !== cdText) { cdEl.textContent = cdText; changed = true; }
                }
            }
        }
      });
    });
    

    
    // Resume observing if we are still within the 5 seconds window
    if (observer) {
        observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
  }

  // Run immediately for initial render
  applyReplacements();

  // main.js runs on DOMContentLoaded and resets our changes using hardcoded config.js
  // So we run applyReplacements AGAIN after DOMContentLoaded to overwrite main.js
  document.addEventListener('DOMContentLoaded', function() {
      setTimeout(function() {
          applyReplacements();
          
          // In builder mode, skip the video intro so user can scroll and see map/etc.
          if (window.isBuilderMode) {
              var vi = document.getElementById('video-intro');
              if (vi) vi.style.display = 'none';
              document.body.style.overflow = 'auto';
              // Force GSAP to reveal elements that might be hidden before animation
              if (typeof window.playHeroAnimation === 'function') {
                  window.playHeroAnimation();
              }

              // Restore scroll position
              var savedScroll = sessionStorage.getItem('builderScrollY');
              if (savedScroll) {
                  window.scrollTo(0, parseInt(savedScroll, 10));
              }

              // Save scroll position for next reload
              window.addEventListener('scroll', function() {
                  sessionStorage.setItem('builderScrollY', window.scrollY);
              });
          }
      }, 50);
      
      // Also run after short delays in case of slow renders or GSAP animations
      setTimeout(applyReplacements, 200);
      setTimeout(applyReplacements, 600);
      setTimeout(applyReplacements, 1500);
  });

  // MutationObserver - watch for DOM changes by Tilda and re-apply
  // IMPORTANT: Ignore attribute mutations on iframes (e.g. src changes) to prevent infinite loop
  observer = new MutationObserver(function(mutations) {
    var shouldRun = mutations.some(function(m) {
        // Skip attribute changes on iframes (src update causes infinite loop)
        if (m.type === 'attributes' && m.target.tagName === 'IFRAME') return false;
        return true;
    });
    if (shouldRun) applyReplacements();
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] });

  // Stop observing after 5 seconds to avoid performance issues
  setTimeout(function() { 
      if (observer) {
          observer.disconnect(); 
          observer = null;
      }
  }, 5000);
})();
</script>`;

      $('body').append(injectedScript);
    }

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.send($.html());
  } catch (error) {
    console.error('Error rendering template preview:', error);
    res.status(500).send('Error rendering preview');
  }
});

const photoUpload = multer({ dest: 'uploads/' });

// Upload Photo Endpoint
router.post('/upload-photo', photoUpload.single('photo'), (req, res) => {
    try {
       const { url, photoId } = req.body;
       if (!req.file || !url) {
           return res.status(400).json({ error: 'Missing file or url' });
       }

       const relativePath = url.replace(/^\//, ''); // remove leading slash
       // The directory of the invite (e.g. invite 1 - Copy/)
       const inviteDir = path.dirname(path.join(__dirname, '../../frontend/public', relativePath));
       const assetsDir = path.join(inviteDir, 'assets/images');
       
       if (!fs.existsSync(assetsDir)) {
           fs.mkdirSync(assetsDir, { recursive: true });
       }
       
       const ext = path.extname(req.file.originalname) || '.jpg';
       const fileName = `custom_${photoId}_${Date.now()}${ext}`;
       const destPath = path.join(assetsDir, fileName);
       
       // Move uploaded file
       fs.renameSync(req.file.path, destPath);
       
       res.json({ success: true, url: `assets/images/${fileName}` });
    } catch (err) {
       console.error('Error uploading photo:', err);
       res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
