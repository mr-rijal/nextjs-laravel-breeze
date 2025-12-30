import { Application } from '@expressforge/core'
import { Route } from '@expressforge/core'
import express from 'express'

const app = new Application({
  name: 'ExpressForge Test App',
  port: 3000,
  env: process.env.NODE_ENV || 'development'
})

// Middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
Route.get('/', (req, res) => {
  res.json({
    message: 'Welcome to ExpressForge!',
    version: '0.1.0',
    endpoints: {
      health: '/api/health',
      users: '/api/users'
    }
  })
})

Route.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

// Register routes
app.app.use(app.router().router)

// Boot and start
await app.boot()

app.listen(3000, () => {
  console.log('🚀 ExpressForge Test App running on http://localhost:3000')
  console.log('📚 API Documentation: http://localhost:3000/api/health')
})

