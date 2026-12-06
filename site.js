(function () {
  var config = window.ADJACENT || {};
  var appUrl = config.appUrl || './';

  document.querySelectorAll('[data-app-link]').forEach(function (link) {
    link.setAttribute('href', appUrl);
  });

  var platforms = [
    { id: 'windows', label: 'Windows', icon: 'W', match: /win|windows/i, blurb: 'Desktop build. No installer, no admin rights: unzip and run Adjacent.exe.', steps: ['Download the .zip', 'Right-click → Extract All', 'Open Adjacent.exe', 'SmartScreen: More info → Run anyway'] },
    { id: 'android', label: 'Android', icon: 'A', match: /\.apk$|android/i, blurb: 'Direct APK. Sideload it or open with your file manager.', steps: ['Download the .apk', 'Open it from Downloads', 'Allow install from this source', 'Open Adjacent'] },
    { id: 'macos', label: 'macOS', icon: 'M', match: /mac|darwin|\.dmg$/i, blurb: 'Universal build for Apple silicon and Intel. Drag to Applications.', steps: ['Download the .dmg', 'Drag Adjacent to Applications', 'First launch: right-click → Open', 'Approve in Privacy & Security if asked'] },
    { id: 'linux', label: 'Linux', icon: 'L', match: /linux|appimage|\.deb$/i, blurb: 'AppImage for x64 distributions. Mark executable and run.', steps: ['Download the AppImage', 'chmod +x Adjacent-*.AppImage', './Adjacent-*.AppImage', 'No install needed'] },
    { id: 'ios', label: 'iOS', icon: 'i', match: /\.ipa$|ios/i, blurb: 'TestFlight or App Store build. Requires an Apple developer signing path.', steps: ['Join the TestFlight beta when it opens', 'Install from TestFlight', 'Sign in with the Apple ID you used'] }
  ];

  function platformFor() {
    var ua = (navigator.userAgent || '').toLowerCase();
    if (/android/.test(ua)) return 'android';
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    if (/mac os|macintosh/.test(ua)) return 'macos';
    if (/linux/.test(ua)) return 'linux';
    return 'windows';
  }

  function size(bytes) {
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
    if (bytes >= 1024) return Math.round(bytes / 1024) + ' KB';
    return bytes + ' B';
  }

  function fileFor(files, platform) {
    for (var i = 0; i < files.length; i++) if (platform.match.test(files[i].name)) return files[i];
    return null;
  }

  function downloadUrl(file) {
    if (config.downloadBase) return String(config.downloadBase).replace(/\/$/, '') + '/' + encodeURIComponent(file.name);
    if (config.githubRepo) return 'https://github.com/' + config.githubRepo + '/releases/latest/download/' + encodeURIComponent(file.name);
    return 'downloads/' + encodeURIComponent(file.name);
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; });
  }

  function card(platform, file, detected) {
    var steps = platform.steps.map(function (step) { return '<li>' + esc(step) + '</li>'; }).join('');
    var head = '<div class="dl-head"><span class="dl-icon" aria-hidden="true">' + platform.icon + '</span><div><h3>' + platform.label + (detected ? ' <em class="tag">your device</em>' : '') + '</h3><p>' + esc(platform.blurb) + '</p></div></div>';
    var body;
    if (file) {
      body = '<div class="file-meta"><span>' + esc(file.name) + '</span><span>' + size(file.bytes) + '</span></div>' +
        '<div class="hash-row"><code>' + esc(file.sha256.slice(0, 16)) + '…</code><button class="link-button" data-hash="' + esc(file.sha256) + '">Copy full SHA-256</button></div>' +
        '<a class="btn primary small" href="' + downloadUrl(file) + '" download>Download ' + platform.label + ' ↓</a>';
    } else {
      body = '<div class="pending-note"><strong>' + (platform.id === 'ios' ? 'Signing not wired yet' : 'Build not published yet') + '.</strong> ' +
        (platform.id === 'ios' ? 'iOS needs macOS, Xcode, and an Apple developer account. The project is scaffolded.' : platform.id === 'android' ? 'The Android project is synced. Build the APK in Android Studio and publish it here.' : 'Package this platform on its own OS, then publish the file.') + '</div>';
    }
    return '<article class="dl-card ' + (file ? 'ready' : 'pending') + '">' + head + body + '<ol class="steps-list">' + steps + '</ol></article>';
  }

  function render(manifest) {
    var files = (manifest && manifest.files) || [];
    var detected = platformFor();
    var built = platforms.filter(function (platform) { return fileFor(files, platform); });
    var grid = document.getElementById('download-grid');
    if (!grid) return;
    grid.innerHTML = platforms.map(function (platform) { return card(platform, fileFor(files, platform), platform.id === detected); }).join('');
    var count = document.getElementById('built-count');
    if (count) count.textContent = built.length + ' of ' + platforms.length + ' platforms built';
    var updated = document.getElementById('updated');
    if (updated && manifest && manifest.generatedAt) updated.textContent = 'Updated ' + new Date(manifest.generatedAt).toLocaleDateString();
    var note = document.getElementById('manifest-note');
    if (note) note.textContent = built.length ? 'Files are served from the publisher of this site. Every build lists a SHA-256 checksum.' : 'No binaries are published here yet. The web app works now.';
    grid.querySelectorAll('[data-hash]').forEach(function (button) {
      button.addEventListener('click', function () {
        var value = button.getAttribute('data-hash');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(function () {
            button.textContent = 'Copied ✓';
            setTimeout(function () { button.textContent = 'Copy full SHA-256'; }, 2400);
          });
        }
      });
    });
  }

  fetch('releases.json', { cache: 'no-cache' })
    .then(function (response) { if (!response.ok) throw new Error('manifest'); return response.json(); })
    .then(render)
    .catch(function () {
      render({ files: [] });
      var note = document.getElementById('manifest-note');
      if (note) note.textContent = 'The release manifest is not reachable. The web app still works.';
    });
})();

(function () {
  var holders = document.querySelectorAll('[data-ad-slot]');
  if (!holders.length) return;
  function documentFor(html) {
    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<base target="_blank"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}' +
      'body{display:flex;align-items:center;justify-content:center;min-height:100%}img,iframe{max-width:100%}</style></head><body>' + html + '</body></html>';
  }
  fetch('ad-slots.json', { cache: 'no-cache' })
    .then(function (response) { if (!response.ok) throw new Error('ads'); return response.json(); })
    .then(function (config) {
      if (!config || config.enabled !== true || !config.slots) return;
      holders.forEach(function (holder) {
        var slot = config.slots[holder.getAttribute('data-ad-slot')] || config.slots.default;
        if (!slot || typeof slot.html !== 'string' || !slot.html.trim()) return;
        var band = holder.closest('[data-ad-band]');
        if (band) band.hidden = false;
        var label = document.createElement('p');
        label.className = 'ad-label';
        label.textContent = slot.label || 'Sponsored';
        var frame = document.createElement('iframe');
        frame.title = slot.label || 'Sponsored placement';
        frame.loading = 'lazy';
        frame.style.height = Math.min(600, Math.max(50, Number(slot.height) || 250)) + 'px';
        if (Number(slot.width)) { frame.style.maxWidth = Math.min(1200, Math.max(120, Number(slot.width))) + 'px'; frame.style.margin = '0 auto'; }
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms');
        frame.srcdoc = documentFor(slot.html);
        holder.appendChild(label);
        holder.appendChild(frame);
      });
    })
    .catch(function () {});
})();
