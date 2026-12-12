
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!submitted) return

    const timer = window.setTimeout(() => {
      setSubmitted(false)
    }, 4000)

    return () => window.clearTimeout(timer)
  }, [submitted])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    const contactData = {
      firstName: String(formData.get('firstName') || '').trim(),
      lastName: String(formData.get('lastName') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      message: String(formData.get('message') || '').trim()
    }

    setError('')
    setSubmitted(false)

    if (Object.values(contactData).some(value => !value)) {
      setError('Please fill in all fields.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('http://localhost:5001/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contactData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Something went wrong.')
      }

      form.reset()
      setSubmitted(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="contact" id="contact">
      <div className="container">
        <div className="contact__heading">
          <span>GET IN TOUCH</span>
          <h2>Let's Have a Conversation</h2>
          <p>
            Have a question or just want to say hello?
            We'd love to hear from you.
          </p>
        </div>

        <div className="contact__container">
          <div className="contact__info">
            <div className="contact__info-heading">
              <span>CONTACT DETAILS</span>
              <h3>Visit NaNa Café</h3>
              <p>
                A good cup of coffee is even better when shared.
                Come visit us or get in touch.
              </p>
            </div>

            <div className="contact__details">
              <div className="info-item">
                <div className="info-item__icon">
                  <i className="fa-solid fa-location-dot"></i>
                </div>
                <div>
                  <h4>Our Location</h4>
                  <p>Your Address Here</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-item__icon">
                  <i className="fa-solid fa-phone"></i>
                </div>
                <div>
                  <h4>Phone Number</h4>
                  <p>+98 912 345 6789</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-item__icon">
                  <i className="fa-solid fa-clock"></i>
                </div>
                <div>
                  <h4>Opening Hours</h4>
                  <p>Everyday · 8:00 AM - 11:00 PM</p>
                </div>
              </div>
            </div>

            <div className="contact__location">
              <div className="contact__map-art">
                <i className="fa-solid fa-location-dot"></i>
                <span>NaNa Café</span>
              </div>

              <div className="contact__location-caption">
                <strong>Our Location</strong>
                <span>Location details coming soon</span>
              </div>
            </div>
          </div>

          <div className="contact__form">
            <div className="contact__form-heading">
              <span>SEND US A MESSAGE</span>
              <h3>We'd Love To Hear From You</h3>
              <p>Fill out the form below and we'll get back to you.</p>
            </div>

            <form id="contactForm" onSubmit={handleSubmit}>
              <div className="form-row">
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  aria-label="First Name"
                  required
                />

                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  aria-label="Last Name"
                  required
                />
              </div>

              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                aria-label="Phone Number"
                required
              />

              <textarea
                name="message"
                rows={6}
                placeholder="Write your message..."
                aria-label="Your Message"
                required
              ></textarea>

              <button
                type="submit"
                className="btn btn-primary contact__submit"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                <i className="fa-solid fa-arrow-right"></i>
              </button>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <div
                className={`form-success ${submitted ? 'show' : ''}`}
                id="formSuccess"
                aria-live="polite"
              >
                <div className="form-success__icon">
                  <i className="fa-solid fa-check"></i>
                </div>
                <div className="form-success__text">
                  <strong>ممنون که با NaNa Café در ارتباط بودید</strong>
                  <span>
                    پیام شما با موفقیت دریافت شد. به‌زودی با شما تماس می‌گیریم.
                  </span>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact
