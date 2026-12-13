import StoreHours from "./store-hours";
import {
  ArrowDown,
  ArrowUpRight,
  Clock,
  MapPin,
  Phone,
  Store,
} from "lucide-react";
import type { PublicStore } from "../lib/store";
import { directions, telephone } from "../lib/store";

export function StoreIntro({ store }: { store: PublicStore }) {
  return (
    <>
      <section
        className={"welcome" + (store.storePhoto ? " has-photo" : "")}
        aria-labelledby="welcome-title"
      >
        <div className="welcome-copy">
          <p className="eyebrow">
            <span />
            {store.city
              ? "Your pharmacy in " + store.city
              : "Your neighbourhood pharmacy"}
          </p>
          <StoreHours
            schedule={store.openingHours}
            legacy={store.hours}
            statusOnly
          />
          <h1 id="welcome-title">
            A familiar place.
            <br />
            <em>For everyday care.</em>
          </h1>
          <p className="welcome-description">
            {store.description ||
              "Welcome to " +
                store.name +
                ". Check medicine availability before you visit, meet our pharmacy team and find everything you need to get in touch."}
          </p>
          <div className="hero-actions">
            <a className="button" href="#stock">
              Find a medicine <ArrowDown size={18} aria-hidden="true" />
            </a>
            {store.phone && (
              <a className="text-link" href={telephone(store.phone)}>
                <Phone size={18} aria-hidden="true" />
                Call the pharmacy
              </a>
            )}
          </div>
          <p className="hero-note">
            Medicine availability, store details and a direct line to our team.
          </p>
        </div>
        {store.storePhoto ? (
          <figure className="store-photo">
            <img
              src={store.storePhoto}
              alt={store.name + " pharmacy"}
              width={1200}
              height={900}
              fetchPriority="high"
              decoding="async"
            />
            <figcaption>
              <Store size={18} aria-hidden="true" />
              <span>
                {store.name}
                {store.city && <small>{store.city}</small>}
              </span>
            </figcaption>
          </figure>
        ) : (
          <aside className="visit-panel" aria-label="Visit our pharmacy">
            <Store size={34} strokeWidth={1.5} aria-hidden="true" />
            <p className="eyebrow">Come say hello</p>
            <h2>{store.name}</h2>
            {store.address && <p>{store.address}</p>}
            <StoreHours
              schedule={store.openingHours}
              legacy={store.hours}
              compact
            />
            {(store.address || store.location) && (
              <a
                className="text-link"
                href={directions(store)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
          </aside>
        )}
      </section>
      <section className="visit-strip" aria-label="At a glance">
        <div>
          <MapPin size={22} aria-hidden="true" />
          <div>
            <h2>Visit our store</h2>
            <p>{store.address || store.city || "Contact us for our address"}</p>
          </div>
        </div>
        <div>
          <Clock size={22} aria-hidden="true" />
          <div>
            <h2>Opening hours</h2>
            <StoreHours
              schedule={store.openingHours}
              legacy={store.hours}
              compact
            />
          </div>
        </div>
        <div>
          <Phone size={22} aria-hidden="true" />
          <div>
            <h2>Talk to our team</h2>
            {store.phone ? (
              <a href={telephone(store.phone)}>{store.phone}</a>
            ) : (
              <p>See our contact details below</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
