import { useCallback, useState } from 'react'
import CartDrawer from './CartDrawer'
import { useCart } from './cart'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const items = useCart()
  const count = items.reduce((sum, item) => sum + item.quantity, 0)

  const closeMenu = () => {
    setMenuOpen(false)
  }

  const closeCart = useCallback(() => setCartOpen(false), [])

  return (
    <>
      <header className="header">
        <div className="container">
          <a href="#home" className="logo" onClick={closeMenu}>
            <img src="/images/logo.jpg" alt="NaNa Café" />
            <span>NaNa Café</span>
          </a>

          <nav className={`navbar ${menuOpen ? 'mobile-open' : ''}`}>
            <ul className="nav-list">
              <li>
                <a href="#home" className="active" onClick={closeMenu}>
                  Home
                </a>
              </li>
              <li>
                <a href="#menu" onClick={closeMenu}>
                  Menu
                </a>
              </li>
              <li>
                <a href="#about" onClick={closeMenu}>
                  About
                </a>
              </li>
              <li>
                <a href="#contact" onClick={closeMenu}>
                  Contact
                </a>
              </li>
            </ul>
          </nav>

          <div className="header-actions">
            <button
              className="cart-btn"
              type="button"
              aria-label="سبد خرید"
              onClick={() => {
                closeMenu()
                setCartOpen(true)
              }}
            >
              <i className="fa-solid fa-bag-shopping"></i>
              {count > 0 && <span key={count} className="cart-btn__count">{count}</span>}
            </button>

            <button
              className="menu-btn"
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
            </button>
          </div>
        </div>
      </header>

      <CartDrawer open={cartOpen} onClose={closeCart} />
    </>
  )
}

export default Navbar