import { useEffect, useRef, useState } from 'react'
import type { Product, ProductCategory } from '../data/products'
import { addToCart, syncCart, useLastAdded } from './cart'

const subcategories: Record<ProductCategory, string[]> = {
  food: ['breakfast', 'soup', 'salad', 'appetizer', 'pizza'],
  drinks: ['hot', 'cold'],
  dessert: ['bakery', 'dessert'],
}

const categoryLabels: Record<string, string> = {
  breakfast: 'Breakfast',
  soup: 'Soup',
  salad: 'Salad',
  appetizer: 'Appetizer',
  pizza: 'Pizza',
  hot: 'Hot Drinks',
  cold: 'Cold Drinks',
  bakery: 'Bakery',
  dessert: 'Dessert',
}

function Menu() {
  const [products, setProducts] = useState<Product[]>([])
  const [loadError, setLoadError] = useState('')
  const lastAdded = useLastAdded()
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('food')
  const [activeSubcategory, setActiveSubcategory] = useState('breakfast')
  const [trackIndex, setTrackIndex] = useState(1)
  const [isAnimating, setIsAnimating] = useState(false)
  const [flippedId, setFlippedId] = useState<number | null>(null)
  const [viewportWidth, setViewportWidth] = useState(0)

  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const touchStart = useRef({ x: 0, y: 0 })

  const currentProducts = products.filter(
    (product) =>
      product.category === activeCategory &&
      product.subCategory === activeSubcategory
  )

  const infiniteLoop = currentProducts.length > 3

  const extendedProducts: Product[] = infiniteLoop
    ? [
        currentProducts[currentProducts.length - 1],
        ...currentProducts,
        currentProducts[0],
      ]
    : currentProducts

  const changeCategory = (category: ProductCategory) => {
    setActiveCategory(category)
    setActiveSubcategory(subcategories[category][0])
    setTrackIndex(1)
    setFlippedId(null)
    setIsAnimating(false)
  }

  const changeSubcategory = (subcategory: string) => {
    setActiveSubcategory(subcategory)
    setTrackIndex(1)
    setFlippedId(null)
    setIsAnimating(false)
  }

  const updatePosition = (index: number, animate: boolean) => {
    const viewport = viewportRef.current
    const track = trackRef.current

    if (!viewport || !track || !track.children.length) return

    const firstCard = track.children[0] as HTMLElement
    const cardWidth = firstCard.offsetWidth
    const styles = window.getComputedStyle(track)
    const gap = parseFloat(styles.gap) || 45

    const offset =
      index * (cardWidth + gap) -
      viewport.offsetWidth / 2 +
      cardWidth / 2

    track.style.transition = animate ? 'transform .6s ease' : 'none'
    track.style.transform = `translateX(${-offset}px)`
  }

  const updateActiveCards = () => {
    const track = trackRef.current
    if (!track) return

    Array.from(track.children).forEach((element, index) => {
      const card = element as HTMLElement

      card.classList.remove('left', 'center', 'right')

      if (index === trackIndex) {
        card.classList.add('center')
      } else if (index === trackIndex - 1) {
        card.classList.add('left')
      } else if (index === trackIndex + 1) {
        card.classList.add('right')
      }
    })
  }

  useEffect(() => {
    fetch('http://localhost:5001/api/products')
      .then((response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((result) => {
        setProducts(result.products)
        syncCart(result.products)
      })
      .catch(() => setLoadError('منو بارگذاری نشد. لطفاً کمی بعد دوباره امتحان کنید.'))
  }, [])

  useEffect(() => {
    setTrackIndex(infiniteLoop ? 1 : Math.min(1, currentProducts.length - 1))
    setFlippedId(null)
    setIsAnimating(false)
  }, [activeCategory, activeSubcategory, products.length])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const observer = new ResizeObserver(() => {
      setViewportWidth(viewport.offsetWidth)
    })

    observer.observe(viewport)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    updatePosition(trackIndex, isAnimating)
    updateActiveCards()
  }, [trackIndex, isAnimating, viewportWidth, extendedProducts.length])

  const goNext = () => {
    if (isAnimating || currentProducts.length <= 1) return

    if (!infiniteLoop && trackIndex >= currentProducts.length - 1) return

    setFlippedId(null)
    setIsAnimating(true)
    setTrackIndex((index) => index + 1)
  }

  const goPrev = () => {
    if (isAnimating || currentProducts.length <= 1) return

    if (!infiniteLoop && trackIndex <= 0) return

    setFlippedId(null)
    setIsAnimating(true)
    setTrackIndex((index) => index - 1)
  }

  const handleTransitionEnd = () => {
    if (!infiniteLoop) {
      setIsAnimating(false)
      return
    }

    if (trackIndex === extendedProducts.length - 1) {
      setTrackIndex(1)
      setIsAnimating(false)
    } else if (trackIndex === 0) {
      setTrackIndex(currentProducts.length)
      setIsAnimating(false)
    } else {
      setIsAnimating(false)
    }
  }

  const handleCardClick = (product: Product, index: number) => {
    if (isAnimating) return

    if (index === trackIndex) {
      setFlippedId((current) =>
        current === product.id ? null : product.id
      )
      return
    }

    setFlippedId(null)
    setIsAnimating(true)
    setTrackIndex(index)
  }

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return

    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    }
  }

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const diffX = event.changedTouches[0].clientX - touchStart.current.x
    const diffY = event.changedTouches[0].clientY - touchStart.current.y

    if (Math.abs(diffY) > Math.abs(diffX)) return
    if (Math.abs(diffX) < 50 || isAnimating) return

    if (diffX < 0) {
      goNext()
    } else {
      goPrev()
    }
  }

  return (
    <section className="menu" id="menu">
      <div className="container">
        <div className="section-title">
          <span>Explore</span>
          <h2>Our Menu</h2>
        </div>

        <div className="menu-tabs">
          <button
            type="button"
            className={`menu-tab ${activeCategory === 'food' ? 'active' : ''}`}
            onClick={() => changeCategory('food')}
          >
            <img src="/images/category/food.png" alt="" />
            <span>Food</span>
          </button>

          <button
            type="button"
            className={`menu-tab ${activeCategory === 'drinks' ? 'active' : ''}`}
            onClick={() => changeCategory('drinks')}
          >
            <img src="/images/category/drinks.png" alt="" />
            <span>Drinks</span>
          </button>

          <button
            type="button"
            className={`menu-tab ${activeCategory === 'dessert' ? 'active' : ''}`}
            onClick={() => changeCategory('dessert')}
          >
            <img src="/images/category/dessert.png" alt="" />
            <span>Dessert</span>
          </button>
        </div>

        <div className="submenu-wrapper">
          {(Object.keys(subcategories) as ProductCategory[]).map((category) => (
            <div
              key={category}
              className={`submenu ${activeCategory === category ? 'active' : ''}`}
              data-menu={category}
            >
              {subcategories[category].map((subcategory) => (
                <button
                  key={subcategory}
                  type="button"
                  className={`submenu-btn ${
                    activeSubcategory === subcategory ? 'active' : ''
                  }`}
                  data-sub={subcategory}
                  onClick={() => changeSubcategory(subcategory)}
                >
                  {categoryLabels[subcategory]}
                </button>
              ))}
            </div>
          ))}
        </div>

        {loadError && (
          <p role="alert" style={{ textAlign: 'center' }}>{loadError}</p>
        )}

        <div className="menu-slider">
          <button
            className="slider-arrow prev"
            type="button"
            aria-label="Previous"
            onClick={goPrev}
          >
            <i className="fa-solid fa-chevron-left"></i>
          </button>

          <div
            className="slider-viewport"
            ref={viewportRef}
          >
            <div
              className="slider-track"
              ref={trackRef}
              onTransitionEnd={handleTransitionEnd}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {extendedProducts.map((product, index) => (
                <article
                  key={`${product.id}-${index}`}
                  className={`menu-card ${
                    flippedId === product.id && index === trackIndex
                      ? 'flipped'
                      : ''
                  }`}
                  onClick={() => handleCardClick(product, index)}
                >
                  <div className="menu-card__inner">
                    <div className="menu-card__front">
                      <button
                        type="button"
                        className={`menu-card__add ${lastAdded?.id === product.id ? 'added' : ''}`}
                        aria-label={`افزودن ${product.name} به سبد`}
                        title="افزودن به سبد"
                        onClick={(event) => {
                          event.stopPropagation()
                          addToCart(product)
                        }}
                      >
                        <i className={`fa-solid ${lastAdded?.id === product.id ? 'fa-check' : 'fa-plus'}`}></i>
                      </button>

                      <div className="menu-card__image">
                        <img
                          src={`/${product.image}`}
                          alt={product.name}
                          className="item-image"
                          onLoad={(event) =>
                            event.currentTarget.parentElement?.classList.add('loaded')
                          }
                        />
                      </div>

                      <div className="menu-card__content">
                        <h3 className="item-name">{product.name}</h3>

                        <div className="menu-card__footer">
                          <span className="item-price">
                            {product.price.toLocaleString('en-US')} تومان
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="menu-card__back">
                      <ul className="ingredients-list">
                        {product.ingredients.map((ingredient, ingredientIndex) => (
                          <li key={ingredientIndex}>{ingredient}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <button
            className="slider-arrow next"
            type="button"
            aria-label="Next"
            onClick={goNext}
          >
            <i className="fa-solid fa-chevron-right"></i>
          </button>
        </div>

        <div className="slider-indicator">
          <span className="indicator-line"></span>
        </div>
      </div>
    </section>
  )
}

export default Menu