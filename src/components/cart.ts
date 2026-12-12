import { useSyncExternalStore } from 'react'
import type { Product } from '../data/products'

export type CartItem = Product & { quantity: number }

const KEY = 'nana-cart'
const listeners = new Set<() => void>()

// سبد قبلی را از مرورگر می‌خواند
function readStorage(): CartItem[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

let items = readStorage()

function setItems(next: CartItem[]) {
  items = next
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // اگر مرورگر اجازه‌ی ذخیره ندهد، سبد فقط تا بستن صفحه می‌ماند
  }
  listeners.forEach(listener => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useCart = () => useSyncExternalStore(subscribe, () => items)

// محصولی که همین الان اضافه شده (برای نمایش پیام)
let lastAdded: Product | null = null
let timer: ReturnType<typeof setTimeout> | undefined

export const useLastAdded = () => useSyncExternalStore(subscribe, () => lastAdded)

function announce(product: Product) {
  lastAdded = product
  clearTimeout(timer)
  timer = setTimeout(() => {
    lastAdded = null
    listeners.forEach(listener => listener())
  }, 2000)
}

export function addToCart(product: Product) {
  announce(product)
  setItems(
    items.some(item => item.id === product.id)
      ? items.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...items, { ...product, quantity: 1 }]
  )
}

export function changeQuantity(id: number, change: number) {
  setItems(
    items
      .map(item => item.id === id ? { ...item, quantity: item.quantity + change } : item)
      .filter(item => item.quantity > 0)
  )
}

export function clearCart() {
  setItems([])
}

export function removeFromCart(id: number) {
  setItems(items.filter(item => item.id !== id))
}

// قیمت‌ها را با دیتابیس یکی می‌کند و محصولات حذف‌شده را برمی‌دارد
export function syncCart(products: Product[]) {
  setItems(
    items.flatMap(item => {
      const product = products.find(p => p.id === item.id)
      return product ? [{ ...product, quantity: item.quantity }] : []
    })
  )
}