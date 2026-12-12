
function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__container">
        <div className="footer__brand">
          <img src="/images/logo.jpg" alt="NaNa Café" />
          <h3>NaNa Café</h3>
          <p>Fresh Coffee • Handmade Bakery • Warm Moments</p>
        </div>

        <div className="footer__links">
          <h4>Navigation</h4>
          <a href="#home">Home</a>
          <a href="#menu">Menu</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="footer__social">
          <h4>Follow Us</h4>

          <a href="#" aria-label="Instagram">
            <i className="fa-brands fa-instagram"></i>
          </a>

          <a href="#" aria-label="LinkedIn">
            <i className="fa-brands fa-linkedin"></i>
          </a>
        </div>
      </div>

      <div className="footer__bottom">
        <p>© 2026 NaNa Café. All Rights Reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
