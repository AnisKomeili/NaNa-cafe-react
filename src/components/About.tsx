
function About() {
  return (
    <section className="about" id="about">
      <div className="container about__container">
        <div className="about__image">
          <img src="/images/about us.jpg" alt="NaNa Café" />
        </div>

        <div className="about__content">
          <span className="section-subtitle">About Us</span>
          <h2>More Than Just Coffee</h2>

          <p>
            At NaNa Café, every cup tells a story. We believe coffee is more
            than a drink—it's a reason to slow down, connect with people and
            enjoy life's simple moments.
          </p>

          <p>
            From freshly roasted beans to handmade desserts, every detail is
            prepared with care. Whether you're here to work, meet friends or
            simply relax, we want every visit to feel warm and memorable.
          </p>

          <button className="btn btn-primary about-btn" type="button">
            Read More
          </button>
        </div>
      </div>
    </section>
  )
}

export default About
