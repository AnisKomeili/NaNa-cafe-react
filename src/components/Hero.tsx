
function Hero() {
  return (
    <section className="hero" id="home">
      <div className="container hero__container">
        <div className="hero__content">
          <span className="hero__subtitle">
            Welcome to
          </span>

          <h1 className="hero__title">
            NaNa Café
          </h1>

          <p className="hero__text">
            Fresh coffee, handmade bakery and warm conversations.
            A cozy place where every cup is crafted with love.
          </p>

          <div className="hero__buttons">
            <a href="#menu" className="btn btn-primary">
              Explore Menu
              <i className="fa-solid fa-arrow-right"></i>
            </a>
          </div>
        </div>

        <div className="hero__image">
          <img
            className="coffee-img"
            src="/images/latte.webp"
            alt="Coffee Cup"
          />

          <img
            className="coffee-beans"
            src="/images/coffe beans.png"
            alt="Coffee Beans"
          />

          <div className="special-card">
            <span>Today's Special</span>
            <h3>Caramel Latte</h3>

            <p>
              Double Espresso
              <br />
              Creamy Milk
              <br />
              Caramel Syrup
            </p>

            <strong>$7.90</strong>
          </div>

          <div className="fresh-badge">
            Fresh
            <br />
            Everyday
          </div>

          <div className="hero-signature">
            Made with ♥ Love
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
