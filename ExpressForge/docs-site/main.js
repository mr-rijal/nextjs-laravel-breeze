import { marked } from 'marked'
import hljs from 'highlight.js'

// Configure marked
marked.setOptions({
  highlight: function(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(code, { language: lang }).value
      } catch (err) {}
    }
    return hljs.highlightAuto(code).value
  },
  breaks: true,
  gfm: true
})

// Documentation files mapping
const docsMap = {
  'getting-started': '../docs/getting-started.md',
  'core': '../docs/core.md',
  'database': '../docs/database.md',
  'validation': '../docs/validation.md',
  'auth': '../docs/auth.md',
  'support': '../docs/support.md',
  'examples': '../docs/examples.md'
}

// Get current page from hash
function getCurrentPage() {
  const hash = window.location.hash.slice(1) || 'getting-started'
  return hash
}

// Load markdown file
async function loadMarkdown(file) {
  try {
    const response = await fetch(file)
    if (!response.ok) {
      throw new Error(`Failed to load ${file}`)
    }
    return await response.text()
  } catch (error) {
    console.error('Error loading markdown:', error)
    return `# Error\n\nFailed to load documentation: ${error.message}`
  }
}

// Render markdown
async function renderPage(page) {
  const app = document.getElementById('app')
  app.innerHTML = '<div class="loading">Loading...</div>'

  const file = docsMap[page]
  if (!file) {
    app.innerHTML = '<div class="error">Page not found</div>'
    return
  }

  try {
    const markdown = await loadMarkdown(file)
    const html = marked.parse(markdown)
    app.innerHTML = `<div class="markdown-content">${html}</div>`
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active')
      if (link.getAttribute('href') === `#${page}`) {
        link.classList.add('active')
      }
    })
  } catch (error) {
    app.innerHTML = `<div class="error">Error: ${error.message}</div>`
  }
}

// Handle navigation
function setupNavigation() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault()
      const page = link.getAttribute('href').slice(1)
      window.location.hash = page
      renderPage(page)
    })
  })

  // Handle hash change
  window.addEventListener('hashchange', () => {
    renderPage(getCurrentPage())
  })
}

// Initialize
setupNavigation()
renderPage(getCurrentPage())

