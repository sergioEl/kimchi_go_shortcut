// src/view.ts
export function renderPage(shortcuts: {name: string, url: string}[], message?: string | null): string {
    return `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>go/ — Shortcuts</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f5f5f5; color: #333; padding: 2rem; }
      .container { max-width: 600px; margin: 0 auto; }
      h1 { font-size: 1.5rem; margin-bottom: 1rem; }
      .card { background: #fff; border-radius: 8px; padding: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,.1); }
      form { display: flex; gap: .5rem; margin-bottom: 1rem; }
      input, button { font-size: .875rem; padding: .5rem .75rem; border-radius: 6px; }
      input { flex: 1; border: 1px solid #ccc; }
      button { background: #0070f3; color: #fff; border: none; cursor: pointer; }
      button:hover { background: #005ad3; }
      ul { list-style: none; }
      li { padding: .5rem 0; border-bottom: 1px solid #eee; display: flex; align-items: center; gap: .5rem; }
      li:last-child { border-bottom: none; }
      .name { font-weight: 600; font-family: monospace; }
      .url { color: #666; font-size: .75rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .empty { color: #999; font-style: italic; }
      .error { color: #e00; font-size: .875rem; margin-top: .5rem; }
      .toast { background: #d4edda; color: #155724; padding: .75rem; border-radius: 6px; margin-bottom: 1rem; border: 1px solid #c3e6cb; }
      .search-bar { width: 100%; margin-bottom: 1rem; padding: .5rem; border: 1px solid #ccc; border-radius: 6px; }
      
      /* A11y: Visually hide labels but keep them for screen readers */
      .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0; }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>go/ — URL Shortcuts</h1>
      
      ${message ? `<div class="toast" role="alert">${message}</div>` : ''}
  
      <div class="card">
        <form id="shortcut-form">
          <label for="shortcut-name" class="sr-only">Shortcut Name</label>
          <input type="text" id="shortcut-name" name="name" placeholder="shortcut name (e.g. jira)" required />
          
          <label for="shortcut-url" class="sr-only">Destination URL</label>
          <input type="url" id="shortcut-url" name="url" placeholder="https://example.com" required />
          
          <button type="submit">Create</button>
        </form>
        
        <!-- A11y: aria-live ensures dynamically injected errors are read out loud -->
        <p id="error-message" class="error" style="display: none;" aria-live="polite"></p>
        
        ${shortcuts.length > 0 ? `<label for="search" class="sr-only">Search shortcuts</label><input type="search" id="search" class="search-bar" placeholder="Filter shortcuts..." />` : ''}
  
        ${shortcuts.length === 0 
          ? '<p class="empty">No shortcuts yet.</p>' 
          : `<ul id="shortcut-list">${
              shortcuts.map(({name, url}) => 
                `<li><span class="name">go/${name}</span> → <span class="url"><a href="/${name}" target="_blank" rel="noopener noreferrer">${url}</a></span></li>`
              ).join("")
            }</ul>`
        }
      </div>
    </div>
  
    <script>
      // Search filtering
      const searchInput = document.getElementById('search');
      const listItems = document.querySelectorAll('#shortcut-list li');
      
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          const term = e.target.value.toLowerCase();
          listItems.forEach(li => {
            const name = li.querySelector('.name').textContent.toLowerCase();
            li.style.display = name.includes(term) ? 'flex' : 'none';
          });
        });
      }
  
      // API Form Submission
      const form = document.getElementById('shortcut-form');
      const errorEl = document.getElementById('error-message');
  
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorEl.style.display = 'none';
        
        const formData = new FormData(form);
        const data = { name: formData.get('name'), url: formData.get('url') };
  
        try {
          const response = await fetch('/api/shortcuts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
  
          const result = await response.json();
  
          if (!response.ok) {
            errorEl.textContent = result.error;
            errorEl.style.display = 'block';
          } else {
            window.location.href = '/?success=true';
          }
        } catch (err) {
          errorEl.textContent = 'A network error occurred.';
          errorEl.style.display = 'block';
        }
      });
    </script>
  </body>
  </html>`;
  }