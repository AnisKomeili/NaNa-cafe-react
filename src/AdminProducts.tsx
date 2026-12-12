import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Product, ProductCategory, ProductSubCategory } from './data/products'

const API = 'http://localhost:5001/api/products'

const categories: Record<ProductCategory, { label: string; subs: [ProductSubCategory, string][] }> = {
  food: {
    label: 'غذا',
    subs: [['breakfast', 'صبحانه'], ['soup', 'سوپ'], ['salad', 'سالاد'], ['appetizer', 'پیش‌غذا'], ['pizza', 'پیتزا']]
  },
  drinks: { label: 'نوشیدنی', subs: [['hot', 'گرم'], ['cold', 'سرد']] },
  dessert: { label: 'دسر', subs: [['bakery', 'بیکری'], ['dessert', 'دسر']] }
}

const emptyForm = {
  id: null as number | null,
  category: 'food' as ProductCategory,
  subCategory: 'breakfast' as ProductSubCategory,
  name: '',
  price: '',
  ingredients: '',
  image: ''
}

// عدد فارسی و عربی را هم قبول می‌کند
const toNumber = (value: string) =>
  Number(
    value
      .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
      .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
      .replace(/[,٬\s]/g, '')
  )

function AdminProducts({ password }: { password: string }) {
  const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState<typeof emptyForm | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadProducts = async () => {
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error()
      setProducts((await response.json()).products)
    } catch {
      setError('دریافت محصولات انجام نشد.')
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const openForm = (product?: Product) => {
    setError('')
    setForm(
      product
        ? {
            ...product,
            price: String(product.price),
            ingredients: product.ingredients.join('\n'),
            image: product.image.replace('images/menu/', '')
          }
        : emptyForm
    )
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!form) return

    const price = toNumber(form.price)
    if (!Number.isInteger(price) || price <= 0) {
      setError('قیمت را به صورت عدد وارد کنید.')
      return
    }

    setError('')
    setSaving(true)

    try {
      const response = await fetch(form.id ? `${API}/${form.id}` : API, {
        method: form.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify({
          category: form.category,
          subCategory: form.subCategory,
          name: form.name,
          price,
          ingredients: form.ingredients.split('\n').map(item => item.trim()).filter(Boolean),
          image: `images/menu/${form.image.trim()}`
        })
      })

      if (!response.ok) throw new Error()
      setForm(null)
      await loadProducts()
    } catch {
      setError('ذخیره انجام نشد. اطلاعات و روشن بودن سرور را بررسی کنید.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (product: Product) => {
    if (!window.confirm(`«${product.name}» از منو حذف شود؟`)) return
    setError('')

    try {
      const response = await fetch(`${API}/${product.id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': password }
      })

      if (!response.ok) throw new Error()
      await loadProducts()
    } catch {
      setError('حذف انجام نشد.')
    }
  }

  return (
    <>
      <div className="admin-toolbar">
        <span>{products.length.toLocaleString('fa-IR')} محصول</span>
        <button type="button" className="admin-btn" onClick={() => openForm()}>
          + محصول جدید
        </button>
      </div>

      {error && <div className="admin-error" role="alert">{error}</div>}

      {form && (
        <form className="admin-form" onSubmit={save}>
          <h2>{form.id ? 'ویرایش محصول' : 'محصول جدید'}</h2>

          <label>
            اسم
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </label>

          <label>
            قیمت (تومان)
            <input inputMode="numeric" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
          </label>

          <label>
            دسته
            <select
              value={form.category}
              onChange={e => {
                const category = e.target.value as ProductCategory
                setForm({ ...form, category, subCategory: categories[category].subs[0][0] })
              }}
            >
              {Object.entries(categories).map(([value, item]) => (
                <option key={value} value={value}>{item.label}</option>
              ))}
            </select>
          </label>

          <label>
            زیردسته
            <select value={form.subCategory} onChange={e => setForm({ ...form, subCategory: e.target.value as ProductSubCategory })}>
              {categories[form.category].subs.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>

          <label className="admin-form__wide">
            اسم فایل عکس (مثلاً latte.jfif)
            <input dir="ltr" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} required />
          </label>

          <label className="admin-form__wide">
            مواد تشکیل‌دهنده (هر کدام در یک خط)
            <textarea rows={4} value={form.ingredients} onChange={e => setForm({ ...form, ingredients: e.target.value })} />
          </label>

          <div className="admin-form__actions">
            <button type="submit" className="admin-btn" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
            <button type="button" className="admin-btn admin-btn--light" onClick={() => setForm(null)}>
              انصراف
            </button>
          </div>
        </form>
      )}

      <section className="admin-list">
        {products.map(product => (
          <article className="admin-card" key={product.id}>
            <div className="admin-card__top">
              <img className="admin-card__image" src={`/${product.image}`} alt="" />
              <div>
                <h2>{product.name}</h2>
                <span>{product.price.toLocaleString('fa-IR')} تومان</span>
              </div>
            </div>

            <p className="admin-card__message">{product.ingredients.join('، ')}</p>

            <div className="admin-card__bottom">
              <button type="button" className="admin-card__edit" onClick={() => openForm(product)}>
                ویرایش
              </button>
              <button type="button" className="admin-card__delete" onClick={() => remove(product)}>
                حذف
              </button>
            </div>
          </article>
        ))}
      </section>
    </>
  )
}

export default AdminProducts