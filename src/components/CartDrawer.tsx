import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { changeQuantity, clearCart, removeFromCart, useCart, useLastAdded } from './cart'
import './Cart.css'

const price = (value: number) => `${value.toLocaleString('en-US')} تومان`

// عدد فارسی و عربی را انگلیسی می‌کند
const toEnglish = (value: string) =>
  value
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/\s/g, '')

const emptyForm = { name: '', phone: '', type: 'table', tableNumber: '', address: '', note: '' }

function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useCart()
  const added = useLastAdded()
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const [step, setStep] = useState<'cart' | 'form' | 'done'>('cart')
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [orderId, setOrderId] = useState<number | null>(null)

  // اگر سبد خالی شد یا پنل بسته شد، به مرحله‌ی اول برگرد
  useEffect(() => {
    if ((step === 'form' && items.length === 0) || (step === 'done' && !open)) setStep('cart')
  }, [step, items.length, open])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    const phone = toEnglish(form.phone)
    const tableNumber = Number(toEnglish(form.tableNumber))

    if (!/^\+?\d{8,15}$/.test(phone)) return setError('شماره تلفن درست نیست.')
    if (form.type === 'table' && !(Number.isInteger(tableNumber) && tableNumber > 0)) {
      return setError('شماره میز را به صورت عدد وارد کنید.')
    }

    setSending(true)
    try {
      const response = await fetch('http://localhost:5001/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          phone,
          tableNumber,
          items: items.map(item => ({ id: item.id, quantity: item.quantity }))
        })
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message)

      setOrderId(result.orderId)
      setStep('done')
      setForm(emptyForm)
      clearCart()
    } catch (err) {
      setError(err instanceof Error && !(err instanceof TypeError) ? err.message : 'ارتباط با سرور برقرار نشد.')
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      <div className={`cart-toast ${added ? 'show' : ''}`} dir="rtl" role="status">
        {added && (
          <>
            <i className="fa-solid fa-circle-check"></i>
            <span>«{added.name}» به سبد خرید اضافه شد</span>
          </>
        )}
      </div>

      <div className={`cart-overlay ${open ? 'show' : ''}`} onClick={onClose}></div>

      <aside className={`cart-drawer ${open ? 'show' : ''}`} dir="rtl" aria-label="سبد خرید">
        <div className="cart-drawer__header">
          <h3>سبد خرید</h3>
          <button type="button" aria-label="بستن" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {step === 'done' ? (
          <div className="cart-done">
            <i className="fa-solid fa-circle-check"></i>
            <h4>سفارش شما ثبت شد</h4>
            <p>شماره سفارش: {orderId?.toLocaleString('fa-IR')}</p>
            <button type="button" className="btn btn-primary" onClick={onClose}>باشه</button>
          </div>
        ) : items.length === 0 ? (
          <p className="cart-empty">سبد خرید شما خالی است ☕</p>
        ) : step === 'form' ? (
          <form className="cart-form" onSubmit={submit}>
            <div className="cart-type">
              {[['table', 'داخل کافه'], ['delivery', 'ارسال']].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={form.type === value ? 'active' : ''}
                  onClick={() => setForm({ ...form, type: value })}
                >
                  {label}
                </button>
              ))}
            </div>

            <input placeholder="اسم" aria-label="اسم" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <input type="tel" placeholder="شماره تلفن" aria-label="شماره تلفن" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />

            {form.type === 'table' ? (
              <input inputMode="numeric" placeholder="شماره میز" aria-label="شماره میز" value={form.tableNumber} onChange={e => setForm({ ...form, tableNumber: e.target.value })} required />
            ) : (
              <textarea rows={3} placeholder="آدرس" aria-label="آدرس" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
            )}

            <textarea rows={2} placeholder="توضیحات (اختیاری)" aria-label="توضیحات" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />

            <p>مبلغ قابل پرداخت: <strong>{price(total)}</strong></p>
            {error && <p className="cart-form__error" role="alert">{error}</p>}

            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? 'در حال ثبت...' : 'ثبت سفارش'}
            </button>
            <button type="button" className="cart-form__back" onClick={() => setStep('cart')}>
              بازگشت به سبد
            </button>
          </form>
        ) : (
          <>
            <ul className="cart-items">
              {items.map(item => (
                <li className="cart-item" key={item.id}>
                  <img src={`/${item.image}`} alt="" />

                  <div className="cart-item__info">
                    <strong>{item.name}</strong>
                    <span>{price(item.price * item.quantity)}</span>

                    <div className="cart-item__qty">
                      <button type="button" aria-label="زیاد کردن" onClick={() => changeQuantity(item.id, 1)}>+</button>
                      <span>{item.quantity.toLocaleString('fa-IR')}</span>
                      <button type="button" aria-label="کم کردن" onClick={() => changeQuantity(item.id, -1)}>−</button>
                    </div>
                  </div>

                  <button type="button" className="cart-item__remove" aria-label="حذف" onClick={() => removeFromCart(item.id)}>
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </li>
              ))}
            </ul>

            <div className="cart-drawer__footer">
              <div>
                <span>جمع کل</span>
                <strong>{price(total)}</strong>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setStep('form')}>
                ادامه و ثبت سفارش
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}

export default CartDrawer