import 'dotenv/config'
import express from 'express'
import type { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import { DatabaseSync } from 'node:sqlite'
import path from 'path'
import { fileURLToPath } from 'url'
import { products } from '../src/data/products.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const db = new DatabaseSync(path.join(__dirname, 'nana-cafe.db'))
const PORT = 5001

db.exec(`
  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    category TEXT NOT NULL,
    sub_category TEXT NOT NULL,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    ingredients TEXT NOT NULL,
    image TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    type TEXT NOT NULL,
    table_number INTEGER,
    address TEXT,
    note TEXT,
    total INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    price INTEGER NOT NULL,
    quantity INTEGER NOT NULL
  );
`)

// بار اول، محصولات را داخل جدول می‌ریزد
if (!db.prepare('SELECT id FROM products LIMIT 1').get()) {
  const insert = db.prepare(
    `INSERT INTO products (id, category, sub_category, name, price, ingredients, image)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )

  for (const p of products) {
    insert.run(p.id, p.category, p.subCategory, p.name, p.price, JSON.stringify(p.ingredients), p.image)
  }
}

const app = express()
app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

// فقط ادمین
const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const password = process.env.ADMIN_PASSWORD

  if (!password || req.get('x-admin-password') !== password) {
    res.status(401).json({ success: false, message: 'Wrong password.' })
    return
  }

  next()
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ success: true, message: 'NaNa Café API is running!' })
})

// ---------- پیام‌ها ----------
app.post('/api/contact', (req: Request, res: Response) => {
  const { firstName, lastName, phone, message } = req.body ?? {}
  const values = [firstName, lastName, phone, message].map(value =>
    typeof value === 'string' ? value.trim() : ''
  )

  if (values.some(value => !value)) {
    res.status(400).json({ success: false, message: 'Please fill in all fields.' })
    return
  }

  db.prepare(
    `INSERT INTO contact_messages (first_name, last_name, phone, message)
     VALUES (?, ?, ?, ?)`
  ).run(...values)

  res.status(201).json({ success: true, message: 'Your message was received successfully.' })
})

app.get('/api/messages', requireAdmin, (_req: Request, res: Response) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all()
  res.json({ success: true, messages })
})

app.delete('/api/messages/:id', requireAdmin, (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM contact_messages WHERE id = ?').run(Number(req.params.id))

  if (result.changes === 0) {
    res.status(404).json({ success: false, message: 'Message not found.' })
    return
  }

  res.json({ success: true })
})

// ---------- محصولات ----------
const categories: Record<string, string[]> = {
  food: ['breakfast', 'soup', 'salad', 'appetizer', 'pizza'],
  drinks: ['hot', 'cold'],
  dessert: ['bakery', 'dessert']
}

// ورودی را بررسی می‌کند و اگر درست نبود null برمی‌گرداند
function readProduct(body: any) {
  const { category, subCategory, name, price, ingredients, image } = body ?? {}

  if (
    !categories[category]?.includes(subCategory) ||
    typeof name !== 'string' || !name.trim() ||
    !Number.isInteger(price) || price <= 0 ||
    !Array.isArray(ingredients) || !ingredients.every(item => typeof item === 'string') ||
    typeof image !== 'string' || !image.trim()
  ) {
    return null
  }

  return [category, subCategory, name.trim(), price, JSON.stringify(ingredients), image.trim()] as const
}

app.get('/api/products', (_req: Request, res: Response) => {
  const rows = db.prepare(
    `SELECT id, category, sub_category AS subCategory, name, price, ingredients, image
     FROM products ORDER BY id`
  ).all()

  res.json({
    success: true,
    products: rows.map(row => ({ ...row, ingredients: JSON.parse(row.ingredients as string) }))
  })
})

app.post('/api/products', requireAdmin, (req: Request, res: Response) => {
  const values = readProduct(req.body)

  if (!values) {
    res.status(400).json({ success: false, message: 'Invalid product.' })
    return
  }

  db.prepare(
    `INSERT INTO products (category, sub_category, name, price, ingredients, image)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(...values)

  res.status(201).json({ success: true })
})

app.put('/api/products/:id', requireAdmin, (req: Request, res: Response) => {
  const values = readProduct(req.body)

  if (!values) {
    res.status(400).json({ success: false, message: 'Invalid product.' })
    return
  }

  const result = db.prepare(
    `UPDATE products
     SET category = ?, sub_category = ?, name = ?, price = ?, ingredients = ?, image = ?
     WHERE id = ?`
  ).run(...values, Number(req.params.id))

  if (result.changes === 0) {
    res.status(404).json({ success: false, message: 'Product not found.' })
    return
  }

  res.json({ success: true })
})

app.delete('/api/products/:id', requireAdmin, (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id))

  if (result.changes === 0) {
    res.status(404).json({ success: false, message: 'Product not found.' })
    return
  }

  res.json({ success: true })
})

// ---------- سفارش‌ها ----------
const statuses = ['new', 'preparing', 'done', 'canceled']

app.post('/api/orders', (req: Request, res: Response) => {
  const { name, phone, type, tableNumber, address, note, items } = req.body ?? {}
  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

  if (
    !text(name) ||
    !/^\+?\d{8,15}$/.test(text(phone)) ||
    !['table', 'delivery'].includes(type) ||
    (type === 'table' && !(Number.isInteger(tableNumber) && tableNumber > 0)) ||
    (type === 'delivery' && !text(address)) ||
    !Array.isArray(items) || items.length === 0
  ) {
    res.status(400).json({ success: false, message: 'اطلاعات سفارش کامل نیست.' })
    return
  }

  // قیمت‌ها از دیتابیس خوانده می‌شوند، نه از مرورگر کاربر
  const findProduct = db.prepare('SELECT name, price FROM products WHERE id = ?')
  const lines: { name: string; price: number; quantity: number }[] = []

  for (const item of items) {
    const product = Number.isInteger(item?.id) ? findProduct.get(item.id) : undefined

    if (!product || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 50) {
      res.status(400).json({ success: false, message: 'یکی از محصولات سبد معتبر نیست. صفحه را تازه کنید.' })
      return
    }

    lines.push({ name: product.name as string, price: product.price as number, quantity: item.quantity })
  }

  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

  db.exec('BEGIN')
  try {
    const order = db.prepare(
      `INSERT INTO orders (name, phone, type, table_number, address, note, total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      text(name), text(phone), type,
      type === 'table' ? tableNumber : null,
      type === 'delivery' ? text(address) : null,
      text(note), total
    )

    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, product_name, price, quantity) VALUES (?, ?, ?, ?)'
    )
    for (const line of lines) {
      insertItem.run(order.lastInsertRowid, line.name, line.price, line.quantity)
    }

    db.exec('COMMIT')
    res.status(201).json({ success: true, orderId: Number(order.lastInsertRowid) })
  } catch (error) {
    db.exec('ROLLBACK')
    console.error(error)
    res.status(500).json({ success: false, message: 'ثبت سفارش انجام نشد.' })
  }
})

app.get('/api/orders', requireAdmin, (_req: Request, res: Response) => {
  const findItems = db.prepare('SELECT product_name, price, quantity FROM order_items WHERE order_id = ?')
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all()

  res.json({
    success: true,
    orders: orders.map(order => ({ ...order, items: findItems.all(order.id as number) }))
  })
})

app.patch('/api/orders/:id', requireAdmin, (req: Request, res: Response) => {
  const { status } = req.body ?? {}

  if (!statuses.includes(status)) {
    res.status(400).json({ success: false, message: 'Invalid status.' })
    return
  }

  const result = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, Number(req.params.id))

  if (result.changes === 0) {
    res.status(404).json({ success: false, message: 'Order not found.' })
    return
  }

  res.json({ success: true })
})

app.listen(PORT, () => {
  console.log(`NaNa Café backend running at http://localhost:${PORT}`)
})