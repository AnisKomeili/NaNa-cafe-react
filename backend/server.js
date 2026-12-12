import express from 'express'
import cors from 'cors'
import initSqlJs from 'sql.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = 5001

app.use(cors({
  origin: 'http://localhost:5173'
}))

app.use(express.json())

// راه‌اندازی SQLite
async function startServer() {
  const SQL = await initSqlJs({
    locateFile: file =>
      path.join(__dirname, 'node_modules', 'sql.js', 'dist', file)
  })

  const dbPath = path.join(__dirname, 'nana-cafe.db')

  const db = fs.existsSync(dbPath)
    ? new SQL.Database(fs.readFileSync(dbPath))
    : new SQL.Database()

  // ساخت جدول پیام‌های تماس
  db.run(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // ذخیره تغییرات دیتابیس در فایل
  function saveDatabase() {
    const data = db.export()
    fs.writeFileSync(dbPath, Buffer.from(data))
  }

  saveDatabase()

  // تست ارتباط با سرور
  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      message: 'NaNa Café API is running!'
    })
  })

   // نمایش پیام‌ها
  app.get('/api/messages', (req, res) => {
    const statement = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC')
    const messages = []

    while (statement.step()) {
      messages.push(statement.getAsObject())
    }

    statement.free()

    res.json({ success: true, messages })
  })

  // دریافت پیام تماس
  app.post('/api/contact', (req, res) => {
    const { firstName, lastName, phone, message } = req.body

    if (!firstName || !lastName || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all fields.'
      })
    }

    db.run(
      `INSERT INTO contact_messages (first_name, last_name, phone, message)
       VALUES (?, ?, ?, ?)`,
      [firstName.trim(), lastName.trim(), phone.trim(), message.trim()]
    )

    saveDatabase()

    res.status(201).json({
      success: true,
      message: 'Your message was received successfully.'
    })
  })

  app.listen(PORT, () => {
    console.log(`NaNa Café backend running at http://localhost:${PORT}`)
  })
}

startServer().catch(error => {
  console.error('Failed to start server:', error)
})