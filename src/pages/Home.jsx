
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  MapPin,
  ShieldCheck,
  Wallet,
  Headphones,
  ArrowUpRight,
  ChevronRight,
  Heart
} from 'lucide-react'

import { properties } from '../data/properties'
import PropertyCard from '../components/PropertyCard'

export default function Home() {
  const [location, setLocation] = useState('Hyderabad')
  const [kind, setKind] = useState('All stays')
  const navigate = useNavigate()

  const featured = properties.slice(0, 3)

  function search(e) {
    e.preventDefault()
    navigate(
      `/search?location=${encodeURIComponent(location)}&type=${encodeURIComponent(kind)}`
    )
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              YOUR NEXT CHAPTER STARTS HERE
            </div>

            <h1>
              Find a place<br />
              to <em>feel at home.</em>
            </h1>

            <p className="hero-sub">
              Good stays. Fair prices. Less searching. Discover PGs and
              hostels that fit your life, your work and your budget.
            </p>

            <form className="search-panel" onSubmit={search}>
              <label className="search-field">
                <MapPin size={19} />
                <span>
                  <small>LOCATION</small>
                  <input
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="City or neighbourhood"
                  />
                </span>
              </label>

              <label className="search-field type-field">
                <span>
                  <small>STAY TYPE</small>
                  <select
                    value={kind}
                    onChange={e => setKind(e.target.value)}
                  >
                    <option>All stays</option>
                    <option>PG</option>
                    <option>Hostel</option>
                    <option>Co-living</option>
                  </select>
                </span>
              </label>

              <button className="btn btn-primary search-submit">
                <Search size={18} /> Find a stay
              </button>
            </form>

            <div className="hero-proof">
              <div className="avatar-stack">
                <i>R</i>
                <i>A</i>
                <i>S</i>
                <i>+</i>
              </div>
              <span>
                <b>Made for real life.</b>
                <br />
                Find your next home with confidence.
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200&q=90"
              alt="Warm, modern and welcoming bedroom"
            />

            <div className="floating-note note-top">
              <span className="note-icon">✦</span>
              <span>
                <b>Spaces that fit you</b>
                <small>Browse stays your way</small>
              </span>
            </div>

            <div className="floating-note note-bottom">
              <div className="note-rating">★ 4.9</div>
              <span>
                <b>Feel good about your choice</b>
                <small>Compare before you decide</small>
              </span>
            </div>

            <div className="visual-caption">
              A BETTER WAY TO FIND YOUR STAY <ArrowUpRight size={15} />
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="container trust-items">
          <span><ShieldCheck /> More informed choices</span>
          <span><Wallet /> Stays for every budget</span>
          <span><Headphones /> Connect with property owners</span>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div>
            <div className="eyebrow">A GOOD PLACE TO START</div>
            <h2>Explore popular stays</h2>
            <p>Whatever brings you to the city, there's a space for you.</p>
          </div>

          <Link to="/search" className="outline-link">
            Explore all stays <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="property-grid">
          {featured.map(p => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">SIMPLE BY DESIGN</div>
              <h2>Your next stay, in 3 steps.</h2>
              <p>Spend less time searching and more time settling in.</p>
            </div>
          </div>

          <div className="steps-grid">
            <div className="step">
              <span className="step-no">01</span>
              <div className="step-icon"><Search /></div>
              <h3>Search your way</h3>
              <p>Choose a city, area, stay type and budget that works for you.</p>
            </div>

            <div className="step">
              <span className="step-no">02</span>
              <div className="step-icon"><Heart /></div>
              <h3>Compare your picks</h3>
              <p>Explore photos, amenities and details to shortlist your favourites.</p>
            </div>

            <div className="step">
              <span className="step-no">03</span>
              <div className="step-icon"><ArrowUpRight /></div>
              <h3>Connect directly</h3>
              <p>Reach out to the property owner to ask questions and plan a visit.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="owner-cta container">
        <div>
          <div className="eyebrow">HAVE A SPACE TO SHARE?</div>
          <h2>Good tenants start<br />with a good listing.</h2>
          <p>Put your property in front of people looking for their next home.</p>
          <Link to="/owner" className="btn btn-dark">
            List your property <ChevronRight size={17} />
          </Link>
        </div>

        <div className="cta-art">
          <div className="cta-circle">SF</div>
          <div className="cta-sticker">
            YOUR SPACE.<br />THEIR NEW HOME.
          </div>
        </div>
      </section>
    </>
  )
}
