import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import '../../styles/public-pages.css';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d\s\-()]{7,20}$/;

function validateForm(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Please enter your phone number.';
  } else if (!PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Please enter a subject.';
  }

  if (!values.message.trim()) {
    errors.message = 'Please enter your message.';
  } else if (values.message.trim().length < 15) {
    errors.message = 'Message must be at least 15 characters.';
  }

  return errors;
}

function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitted(true);
    setFormData(INITIAL_FORM);
  };

  return (
    <>
      <section className="page-hero" aria-labelledby="contact-page-heading">
        <div className="container container-wide">
          <div className="page-hero-inner">
            <span className="section-eyebrow">Get in Touch</span>
            <h1 id="contact-page-heading" className="page-hero-title">
              Contact Us
            </h1>
            <p className="page-hero-description">
              Have a question about departments, appointment scheduling, or
              hospital services? Reach out using the demo contact details or
              send a message below.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-label="Contact details and inquiry form">
        <div className="container container-wide">
          <div className="contact-grid">
            {/* Demo Contact Information */}
            <div className="contact-info-stack">
              <article className="contact-info-card">
                <span
                  className="contact-info-icon contact-info-icon--teal"
                  aria-hidden="true"
                >
                  <MapPin size={21} />
                </span>
                <div>
                  <h2>
                    Hospital Address
                    <span className="contact-demo-tag">Demo</span>
                  </h2>
                  <p>
                    420 Healthcare Avenue, Medical District
                    <br />
                    Kathmandu 44600, Nepal
                  </p>
                </div>
              </article>

              <article className="contact-info-card">
                <span
                  className="contact-info-icon contact-info-icon--blue"
                  aria-hidden="true"
                >
                  <Phone size={21} />
                </span>
                <div>
                  <h2>
                    Phone Number
                    <span className="contact-demo-tag">Demo</span>
                  </h2>
                  <p>
                    Reception:{' '}
                    <a href="tel:+97714500123">+977 1-450-0123</a>
                    <br />
                    Emergency: <a href="tel:+97714500999">+977 1-450-0999</a>
                  </p>
                </div>
              </article>

              <article className="contact-info-card">
                <span
                  className="contact-info-icon contact-info-icon--teal"
                  aria-hidden="true"
                >
                  <Mail size={21} />
                </span>
                <div>
                  <h2>
                    Email Address
                    <span className="contact-demo-tag">Demo</span>
                  </h2>
                  <p>
                    <a href="mailto:care@smartcarehospital.com">
                      care@smartcarehospital.com
                    </a>
                  </p>
                </div>
              </article>

              <article className="contact-info-card">
                <span
                  className="contact-info-icon contact-info-icon--blue"
                  aria-hidden="true"
                >
                  <Clock size={21} />
                </span>
                <div>
                  <h2>Opening Hours</h2>
                  <div className="hours-list">
                    <div className="hours-row">
                      <strong>Sunday – Friday (OPD)</strong>
                      <span>8:00 AM – 7:00 PM</span>
                    </div>
                    <div className="hours-row">
                      <strong>Saturday (OPD)</strong>
                      <span>9:00 AM – 2:00 PM</span>
                    </div>
                    <div className="hours-row">
                      <strong>Emergency Services</strong>
                      <span>Open 24 / 7</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>

            {/* Contact Form */}
            <div className="contact-form-card">
              <h2>Send Us a Message</h2>
              <p className="contact-form-intro">
                Fill out the form below. This frontend preview validates your
                input without sending data to a backend server.
              </p>

              {isSubmitted ? (
                <div className="form-success-banner" role="status">
                  <span className="form-success-icon" aria-hidden="true">
                    <CheckCircle2 size={26} />
                  </span>
                  <h3>Message Received</h3>
                  <p>
                    Thank you for contacting SmartCare. Your inquiry passed
                    validation in this frontend demo and would normally be
                    forwarded to our support team.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setIsSubmitted(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form
                  className="contact-form"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="fullName" className="form-label">
                        Full Name
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        className={`form-control${
                          errors.fullName ? ' form-control--error' : ''
                        }`}
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={
                          errors.fullName ? 'fullName-error' : undefined
                        }
                      />
                      {errors.fullName && (
                        <span id="fullName-error" className="form-error">
                          {errors.fullName}
                        </span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="email" className="form-label">
                        Email
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        className={`form-control${
                          errors.email ? ' form-control--error' : ''
                        }`}
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'email-error' : undefined
                        }
                      />
                      {errors.email && (
                        <span id="email-error" className="form-error">
                          {errors.email}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="phone" className="form-label">
                        Phone Number
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        className={`form-control${
                          errors.phone ? ' form-control--error' : ''
                        }`}
                        placeholder="+977 980-000-0000"
                        value={formData.phone}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={
                          errors.phone ? 'phone-error' : undefined
                        }
                      />
                      {errors.phone && (
                        <span id="phone-error" className="form-error">
                          {errors.phone}
                        </span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="subject" className="form-label">
                        Subject
                      </label>
                      <input
                        id="subject"
                        name="subject"
                        type="text"
                        className={`form-control${
                          errors.subject ? ' form-control--error' : ''
                        }`}
                        placeholder="Appointment inquiry"
                        value={formData.subject}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={
                          errors.subject ? 'subject-error' : undefined
                        }
                      />
                      {errors.subject && (
                        <span id="subject-error" className="form-error">
                          {errors.subject}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="message" className="form-label">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      className={`form-control form-textarea${
                        errors.message ? ' form-control--error' : ''
                      }`}
                      placeholder="Write your message here (minimum 15 characters)..."
                      value={formData.message}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? 'message-error' : undefined
                      }
                    />
                    {errors.message && (
                      <span id="message-error" className="form-error">
                        {errors.message}
                      </span>
                    )}
                  </div>

                  <div>
                    <button type="submit" className="btn btn-primary btn-lg">
                      <Send size={17} aria-hidden="true" />
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Map Placeholder */}
          <div className="map-placeholder" aria-label="Hospital location placeholder">
            <div className="map-placeholder-canvas">
              <span className="map-pin-badge" aria-hidden="true">
                <MapPin size={26} />
              </span>
              <div className="map-placeholder-card">
                <h3>SmartCare Hospital Location (Map Placeholder)</h3>
                <p>
                  420 Healthcare Avenue, Medical District, Kathmandu 44600 —
                  demo location for frontend display.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Contact;
