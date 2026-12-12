import StoreHours from "./store-hours";
import {
  ArrowUpRight,
  Cross,
  Mail,
  MapPin,
  MapPinned,
  Phone,
} from "lucide-react";
import type { PublicStore } from "../lib/store";
import { directions, telephone } from "../lib/store";
export function StoreContact({ store }: { store: PublicStore }) {
  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-title"
    >
      <div>
        <p className="eyebrow">Visit & contact</p>
        <h2 id="contact-title">
          Your next visit
          <br />
          starts here.
        </h2>
        <p>
          Have a question about a medicine? Speak directly with our pharmacy
          team before making the trip.
        </p>
        {(store.address || store.location) && (
          <a
            className="button"
            href={directions(store)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get directions <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        )}
      </div>
      <address className="contact-details">
        <h3>{store.name}</h3>
        {store.address && (
          <p className="icon-line">
            <MapPin size={20} aria-hidden="true" />
            <span>{store.address}</span>
          </p>
        )}
        {store.location && (
          <a
            className="icon-line"
            href={directions(store)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPinned size={20} aria-hidden="true" />
            View store location on map
          </a>
        )}
        <StoreHours schedule={store.openingHours} legacy={store.hours} />
        {store.phone && (
          <a className="icon-line" href={telephone(store.phone)}>
            <Phone size={20} aria-hidden="true" />
            {store.phone}
          </a>
        )}
        {store.email && (
          <a className="icon-line" href={"mailto:" + store.email}>
            <Mail size={20} aria-hidden="true" />
            {store.email}
          </a>
        )}
      </address>
    </section>
  );
}
export function StoreFooter({ store }: { store: PublicStore }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <a className="footer-brand" href="/">
            <Cross size={22} aria-hidden="true" />
            {store.name}
          </a>
          <p>
            {store.city
              ? "Your neighbourhood pharmacy in " + store.city + "."
              : "Your neighbourhood pharmacy."}
          </p>
        </div>
        <nav aria-label="Footer navigation">
          <a href="#stock">Medicine availability</a>
          <a href="#about">Our pharmacy</a>
          <a href="#contact">Visit & contact</a>
        </nav>
        <div className="footer-bottom">
          <span>
            Stock information is for enquiries. Contact the pharmacy to confirm
            availability.
          </span>
          <a className="kemisto-powered" href="https://kemisto.com" target="_blank" rel="noopener noreferrer"><span>Website powered by</span><img className="kemisto-logo" src="/branding/kemisto-horizontal-white.svg" alt="Kemisto.com" width={220} height={38} /></a>
        </div>
      </div>
    </footer>
  );
}
