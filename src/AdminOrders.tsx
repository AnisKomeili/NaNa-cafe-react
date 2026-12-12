import { useEffect, useState } from 'react'

type Order = {
  id: number
  name: string
  phone: string
  type: 'table' | 'delivery'
  table_number: number | null
  address: string | null
  note: string | null
  total: number
  status: string
  created_at: string
  items: { product_name: string; price: number; quantity: number }[]
}

const API = 'http://localhost:5001/api/orders'

const statuses = [
  ['new', 'جدید'],
  ['preparing', 'در حال آماده‌سازی'],
  ['done', 'تحویل شد'],
  ['canceled', 'لغو شد']
]

function AdminOrders({ password }: { password: string }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [error, setError] = useState('')

  const loadOrders = async () => {
    try {
      const response = await fetch(API, { headers: { 'x-admin-password': password } })
      if (!response.ok) throw new Error()
      setOrders((await response.json()).orders)
      setError('')
    } catch {
      setError('دریافت سفارش‌ها انجام نشد.')
    }
  }

  // هر ۱۰ ثانیه سفارش‌های جدید را می‌گیرد
  useEffect(() => {
    loadOrders()
    const timer = window.setInterval(loadOrders, 10000)
    return () => window.clearInterval(timer)
  }, [])

  const changeStatus = async (id: number, status: string) => {
    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify({ status })
      })
      if (!response.ok) throw new Error()
      await loadOrders()
    } catch {
      setError('تغییر وضعیت انجام نشد.')
    }
  }

  return (
    <>
      <div className="admin-toolbar">
        <span>{orders.filter(order => order.status === 'new').length.toLocaleString('fa-IR')} سفارش جدید</span>
        <button type="button" className="admin-btn" onClick={loadOrders}>تازه‌سازی</button>
      </div>

      {error && <div className="admin-error" role="alert">{error}</div>}
      {orders.length === 0 && <div className="admin-empty">هنوز سفارشی ثبت نشده است.</div>}

      <section className="admin-list">
        {orders.map(order => (
          <article className={`admin-card admin-card--${order.status}`} key={order.id}>
            <div>
              <h2>
                سفارش {order.id.toLocaleString('fa-IR')} — {order.type === 'table'
                  ? `میز ${order.table_number?.toLocaleString('fa-IR')}`
                  : 'ارسال'}
              </h2>
              <span>{order.name} — </span>
              <a href={`tel:${order.phone}`} dir="ltr">{order.phone}</a>
              {order.address && <p>{order.address}</p>}
            </div>

            <ul className="admin-order__items">
              {order.items.map((item, index) => (
                <li key={index}>
                  <span>{item.product_name} × {item.quantity.toLocaleString('fa-IR')}</span>
                  <span>{(item.price * item.quantity).toLocaleString('fa-IR')}</span>
                </li>
              ))}
            </ul>

            {order.note && <p>توضیحات: {order.note}</p>}
            <strong>جمع: {order.total.toLocaleString('fa-IR')} تومان</strong>

            <div className="admin-card__bottom">
              <time>
                {new Date(order.created_at.replace(' ', 'T') + 'Z').toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })}
              </time>
              <select
                className="admin-order__status"
                aria-label="وضعیت سفارش"
                value={order.status}
                onChange={event => changeStatus(order.id, event.target.value)}
              >
                {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
          </article>
        ))}
      </section>
    </>
  )
}

export default AdminOrders