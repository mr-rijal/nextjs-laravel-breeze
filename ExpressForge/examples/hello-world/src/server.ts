import { Application } from '@expressforge/core'
import { Route } from '@expressforge/core'
import express from 'express'

const app = new Application()

// Use Express middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Define routes
Route.get('/', (req, res) => {
  res.json({ message: 'Hello from ExpressForge!' })
})

Route.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello World API', timestamp: new Date().toISOString() })
})

// Load router into Express app
app.app.use(app.router().router)

// Boot application
await app.boot()

// Start server
app.listen(3000, () => {
  console.log('ExpressForge server running on http://localhost:3000')
})

