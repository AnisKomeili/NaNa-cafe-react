import { useState } from 'react'
import type { FormEvent } from 'react'
import AdminOrders from './AdminOrders'
import AdminProducts from './AdminProducts'
import './Admin.css'

type Message = {
  id: number
  first_name: string
  last_name: string
  phone: string
  message: string
  created_at: string
}

const formatDate = (value: string) =>
  new Date(value.replace(' ', 'T') + 'Z').toLocaleString('fa-IR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })

function Admin() {
  const [password, setPassword] = useState('')
  const [messages, setMessages] = useState<Message[] | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<'orders' | 'messages' | 'products'>('orders')

  const loadMessages = async () => {
    setError('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:5001/api/messages', {
        headers: { 'x-admin-password': password }
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(response.status === 401 ? 'رمز اشتباه است.' : result.message)
      }

      setMessages(result.messages)
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'ارتباط با سرور برقرار نشد.'
          : err instanceof Error ? err.message : 'خطایی رخ داد.'
      )
    } finally {
      setLoading(false)
    }
  }

  const deleteMessage = async (id: number) => {
    if (!window.confirm('این پیام برای همیشه حذف شود؟')) return
    setError('')

    try {
      const response = await fetch(`http://localhost:5001/api/messages/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': password }
      })

      if (!response.ok) throw new Error()
      setMessages(current => current?.filter(item => item.id !== id) ?? null)
    } catch {
      setError('حذف پیام انجام نشد.')
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    loadMessages()
  }

  const logout = () => {
    setMessages(null)
    setPassword('')
    setError('')
  }

  if (messages === null) {
    return (
      <main className="admin admin--login" dir="rtl">
        <form className="admin-login" onSubmit={handleSubmit}>
          <div className="admin-login__icon">☕</div>
          <h1>NaNa Café</h1>
          <p>ورود به پنل مدیریت</p>

          <input
            type="password"
            placeholder="رمز مدیریت"
            aria-label="رمز مدیریت"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />

          <button type="submit" className="admin-btn" disabled={loading}>
            {loading ? 'در حال ورود...' : 'ورود'}
          </button>

          {error && <div className="admin-error" role="alert">{error}</div>}
        </form>
      </main>
    )
  }

  return (
    <main className="admin" dir="rtl">
      <header className="admin-header">
        <div>
          <h1>پنل مدیریت</h1>
          <p>NaNa Café</p>
        </div>

        <div className="admin-header__actions">
          <button type="button" className="admin-btn admin-btn--light" onClick={logout}>
            خروج
          </button>
        </div>
      </header>

      <nav className="admin-tabs">
        <button type="button" className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
          سفارش‌ها
        </button>
        <button type="button" className={tab === 'messages' ? 'active' : ''} onClick={() => setTab('messages')}>
          پیام‌ها
        </button>
        <button type="button" className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>
          محصولات
        </button>
      </nav>

      {tab === 'orders' ? (
        <AdminOrders password={password} />
      ) : tab === 'products' ? (
        <AdminProducts password={password} />
      ) : (
        <>
          <div className="admin-toolbar">
            <span>{messages.length.toLocaleString('fa-IR')} پیام</span>
            <button type="button" className="admin-btn" onClick={loadMessages} disabled={loading}>
              {loading ? 'کمی صبر کنید...' : 'تازه‌سازی'}
            </button>
          </div>

          {error && <div className="admin-error" role="alert">{error}</div>}
          {messages.length === 0 && <div className="admin-empty">هنوز پیامی نرسیده است.</div>}

          <section className="admin-list">
            {messages.map(item => (
              <article className="admin-card" key={item.id}>
                <div className="admin-card__top">
                  <div className="admin-card__avatar">{item.first_name.charAt(0)}</div>
                  <div>
                    <h2>{item.first_name} {item.last_name}</h2>
                    <a href={`tel:${item.phone}`} dir="ltr">{item.phone}</a>
                  </div>
                </div>

                <p className="admin-card__message" dir="auto">{item.message}</p>
                <div className="admin-card__bottom">
                  <time>{formatDate(item.created_at)}</time>
                  <button type="button" className="admin-card__delete" onClick={() => deleteMessage(item.id)}>
                    حذف
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  )
}

export default Admin