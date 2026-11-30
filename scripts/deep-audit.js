const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';

function fetchUrl(urlPath, options = {}) {
  return new Promise((resolve) => {
    const url = new URL(urlPath, BASE_URL);
    const req = http.request(url, {
      method: options.method || 'GET',
      headers: options.headers || {},
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({
          path: urlPath,
          status: res.statusCode,
          headers: res.headers,
          body,
        });
      });
    });
    req.on('error', (err) => {
      resolve({ path: urlPath, error: err.message });
    });
    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runAudit() {
  console.log('======================================================');
  console.log(' EDC HITAM DEEP SITE-WIDE AUDIT & BUG DETECTION');
  console.log('======================================================\n');

  const issues = [];

  // 1. Audit Pages
  const pages = [
    '/',
    '/about',
    '/events',
    '/events/concept-fusion-2026',
    '/opportunities',
    '/startups',
    '/startups/submit',
    '/team',
    '/contact',
    '/community',
    '/auth/login',
    '/auth/register',
    '/auth/recovery',
    '/auth/reset-password',
    '/admin',
    '/admin/checkin',
    '/dashboard',
    '/robots.txt',
    '/sitemap.xml',
  ];

  console.log('--- Phase 1: Auditing Page Deliveries ---');
  for (const p of pages) {
    const res = await fetchUrl(p);
    if (res.error) {
      issues.push(`Page [${p}] failed to load: ${res.error}`);
      console.log(`❌ ${p} -> ERROR: ${res.error}`);
    } else if (p === '/admin' || p === '/dashboard' || p === '/admin/checkin') {
      if (res.status === 307 || res.status === 200) {
        console.log(`✅ ${p} -> Status ${res.status} (Protected route correctly handled)`);
      } else {
        issues.push(`Protected page [${p}] returned unexpected status: ${res.status}`);
        console.log(`❌ ${p} -> Status ${res.status}`);
      }
    } else if (res.status === 200) {
      console.log(`✅ ${p} -> Status 200 (${(res.body.length / 1024).toFixed(1)} KB)`);
      // Check for any obvious error indicators in rendered HTML
      if (res.body.includes('Application error:') || res.body.includes('Unhandled Runtime Error')) {
        issues.push(`Page [${p}] contains runtime error in rendered body`);
      }
    } else {
      issues.push(`Page [${p}] returned non-200 status: ${res.status}`);
      console.log(`❌ ${p} -> Status ${res.status}`);
    }
  }

  // 2. Audit API Endpoints
  console.log('\n--- Phase 2: Auditing API Routes ---');
  const apiRoutes = [
    { path: '/api/system-config', method: 'GET', expect: [200] },
    { path: '/api/announcements/active', method: 'GET', expect: [200] },
    { path: '/api/admin/system-config', method: 'GET', expect: [401] },
    { path: '/api/admin/events', method: 'GET', expect: [401] },
    { path: '/api/admin/templates', method: 'GET', expect: [401] },
    { path: '/api/admin/assets', method: 'GET', expect: [401] },
    { path: '/api/events/register', method: 'POST', body: {}, expect: [422, 400] },
    { path: '/api/startups/submit', method: 'POST', body: {}, expect: [422, 400] },
    { path: '/api/auth/login', method: 'POST', body: {}, expect: [400] },
    { path: '/api/auth/logout', method: 'POST', body: {}, expect: [200] },
  ];

  for (const api of apiRoutes) {
    const res = await fetchUrl(api.path, {
      method: api.method,
      body: api.body,
      headers: api.body ? { 'Content-Type': 'application/json' } : {},
    });
    if (res.error) {
      issues.push(`API [${api.path}] connection error: ${res.error}`);
      console.log(`❌ ${api.path} -> ERROR: ${res.error}`);
    } else if (api.expect.includes(res.status)) {
      console.log(`✅ ${api.method} ${api.path} -> Status ${res.status} (as expected)`);
    } else {
      issues.push(`API [${api.path}] returned unexpected status ${res.status} (expected ${api.expect.join('/')})`);
      console.log(`❌ ${api.method} ${api.path} -> Status ${res.status}`);
    }
  }

  // 3. Audit Local Image Assets Referenced in Code
  console.log('\n--- Phase 3: Auditing Static Assets in /public ---');
  const publicDir = path.resolve(__dirname, '../public');
  const srcDir = path.resolve(__dirname, '../src');

  function getFiles(dir, filter) {
    let results = [];
    const list = fs.readdirSync(dir);
    for (const file of list) {
      const full = path.join(dir, file);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        results = results.concat(getFiles(full, filter));
      } else if (filter(file)) {
        results.push(full);
      }
    }
    return results;
  }

  const codeFiles = getFiles(srcDir, (f) => f.endsWith('.ts') || f.endsWith('.tsx'));
  const referencedImages = new Set();
  const imageRegex = /['"](\/(?:images|brand|icons)[^'"]+\.(?:png|jpg|jpeg|svg|webp|ico))['"]/g;

  for (const cf of codeFiles) {
    const content = fs.readFileSync(cf, 'utf8');
    let match;
    while ((match = imageRegex.exec(content)) !== null) {
      referencedImages.add(match[1]);
    }
  }

  console.log(`Found ${referencedImages.size} statically referenced assets in source code.`);
  let missingAssets = 0;
  for (const imgPath of referencedImages) {
    const localPath = path.join(publicDir, imgPath);
    if (!fs.existsSync(localPath)) {
      console.log(`⚠️ Missing asset referenced in code: ${imgPath}`);
      issues.push(`Missing static image: ${imgPath}`);
      missingAssets++;
    }
  }
  if (missingAssets === 0) {
    console.log(`✅ All ${referencedImages.size} referenced static assets exist in /public.`);
  }

  // 4. Check for broken internal href links
  console.log('\n--- Phase 4: Auditing Internal Navigation Links ---');
  const linkRegex = /href=['"](\/[a-zA-Z0-9_\-\/#]*)['"]/g;
  const referencedLinks = new Set();
  for (const cf of codeFiles) {
    const content = fs.readFileSync(cf, 'utf8');
    let match;
    while ((match = linkRegex.exec(content)) !== null) {
      const raw = match[1].split('#')[0].split('?')[0];
      if (raw && !raw.startsWith('/_next') && !raw.startsWith('/images') && !raw.startsWith('/api')) {
        referencedLinks.add(raw);
      }
    }
  }

  console.log(`Auditing ${referencedLinks.size} internal application routes...`);
  for (const link of referencedLinks) {
    if (link === '/') continue;
    // Skip dynamic patterns
    if (link.includes('[') || link.includes(':')) continue;
    const res = await fetchUrl(link);
    if (res.status === 404) {
      console.log(`❌ Broken Link: ${link} -> 404 Not Found`);
      issues.push(`Broken link found in code: ${link} returns 404`);
    } else {
      console.log(`✅ Link: ${link} -> Status ${res.status}`);
    }
  }

  console.log('\n======================================================');
  console.log(` AUDIT SUMMARY: ${issues.length} ISSUE(S) DETECTED`);
  console.log('======================================================');
  issues.forEach((iss, i) => console.log(`${i + 1}. ${iss}`));
  return issues;
}

runAudit();
