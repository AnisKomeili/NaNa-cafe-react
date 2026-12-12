
function Features() {
  return (
    <section className="features">
      <div className="container">
        <div className="section-title">
          <span>Why Choose Us</span>
          <h2>Crafted With Love</h2>
        </div>

        <div className="features__grid">
          <article className="feature-card">
            <img src="/images/cb2.jpg" alt="Coffee Beans" />
            <h3>Premium Beans</h3>
            <p>
              Only carefully selected coffee beans from trusted farms.
            </p>
          </article>

          <article className="feature-card">
            <img src="/images/latte art.jfif" alt="Latte Art" />
            <h3>Latte Art</h3>
            <p>
              Every cup is prepared by our experienced baristas.
            </p>
          </article>

          <article className="feature-card">
            <img src="/images/bakery.webp" alt="Bakery" />
            <h3>Fresh Bakery</h3>
            <p>
              Fresh desserts and pastries baked every morning.
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}

export default Features
