import type { CSSProperties } from "react";
import Tracker from "./tracker";
import { Cross, Search, Phone, Mail, Clock, MapPin } from "lucide-react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { resolveStore } from "../lib/resolve";
export const dynamic = "force-dynamic";
type Listing = {
  store: {
    name: string;
    description: string;
    address: string;
    city: string;
    phone: string;
    email: string;
    hours: string;
    stockUpdatedAt: string | null;
    template: string;
    logo: string;
  };
  medicines: {
    id: number;
    name: string;
    pack: string;
    inStock: boolean;
    price: string | null;
  }[];
  total: number;
  page: number;
  licences: { id: number; number: string; holder: string; premises: string }[];
  pharmacists: {
    id: number;
    name: string;
    qualification: string;
    registration: string;
    photo: string;
  }[];
};
export default async function Store({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const host = (await headers()).get("host") || "";
  const slug = await resolveStore(host);
  if (!slug) notFound();
  const search = await searchParams;
  const query = new URLSearchParams({
    q: (search.q || "").slice(0, 100),
    page: /^\d+$/.test(search.page || "") ? search.page! : "1",
  });
  let response: Response;
  try {
    response = await fetch(
      (process.env.API_URL || "http://127.0.0.1:4000") +
        "/public/stores/" +
        slug +
        "?" +
        query,
      { cache: "no-store", signal: AbortSignal.timeout(10000) },
    );
  } catch {
    return (
      <main className="notice">
        <h1>We?ll be back shortly.</h1>
        <p>
          This pharmacy?s website is temporarily unavailable. Please try again
          in a few minutes.
        </p>
      </main>
    );
  }
  if (response.status === 404) notFound();
  if (!response.ok)
    return (
      <main className="notice">
        <h1>We couldn?t load this pharmacy.</h1>
        <p>Please try again in a few minutes.</p>
      </main>
    );
  const { store, medicines, licences, pharmacists, total, page }: Listing =
    await response.json();
  const themes: Record<string, string> = {
    "Emerald Healthcare": "#285739",
    "Clinical Blue": "#28649a",
    "Premium Teal": "#17666a",
    "Modern Purple": "#75548f",
    "Minimal Navy": "#273f59",
    "Natural Olive": "#626b39",
  };
  const theme = themes[store.template] || themes["Emerald Healthcare"];
  const href = (page: number) =>
    "?" + new URLSearchParams({ q: search.q || "", page: String(page) });
  return (
    <div
      className={
        "storefront template-" +
        store.template.toLowerCase().replaceAll(" ", "-")
      }
      style={{ "--green": theme } as CSSProperties}
    >
      <a className="skip" href="#stock">
        Skip to medicine availability
      </a>
      <header>
        <a className="store-name" href="/">
          {store.logo ? (
            <img src={store.logo} alt="" width={36} height={36} />
          ) : (
            <Cross size={25} aria-hidden="true" />
          )}{" "}
          {store.name}
        </a>
        <nav>
          <a href="#stock">Medicine availability</a>
          <a href="#about">Our pharmacy</a>
        </nav>
      </header>
      <main>
        <Tracker />
        <section className="welcome">
          <div>
            <p className="eyebrow">
              {store.city || "Your neighbourhood pharmacy"}
            </p>
            <h1>Care, close to home.</h1>
            <p>
              {store.description ||
                "Find medicine availability and get in touch with our pharmacy."}
            </p>
            <a className="button" href="#stock">
              Find a medicine
            </a>
          </div>
          <aside className="contact">
            <h2>{store.name}</h2>
            <p className="contact-line">
              <MapPin size={18} aria-hidden="true" />
              {store.address}
            </p>
            <p>{store.city}</p>
            {store.hours && (
              <p className="contact-line">
                <Clock size={18} aria-hidden="true" />
                {store.hours}
              </p>
            )}
            {store.phone && (
              <a href={"tel:" + store.phone.replace(/[^+0-9]/g, "")}>
                <Phone size={18} aria-hidden="true" />
                {store.phone}
              </a>
            )}
            {store.email && (
              <a className="contact-line" href={"mailto:" + store.email}>
                <Mail size={18} aria-hidden="true" />
                {store.email}
              </a>
            )}
          </aside>
        </section>
        <section id="stock">
          <div className="section-heading">
            <h2>Medicine availability</h2>
            <p>
              {store.stockUpdatedAt
                ? "Stock updated " +
                  new Date(store.stockUpdatedAt).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  }) +
                  " IST"
                : "Stock has not been updated yet."}
            </p>
          </div>
          <form className="search">
            <label htmlFor="medicine">Medicine name</label>
            <div>
              <input
                id="medicine"
                name="q"
                defaultValue={search.q || ""}
                maxLength={100}
                placeholder="Search medicine names"
              />
              <button>
                <Search size={18} aria-hidden="true" />
                Search stock
              </button>
            </div>
          </form>
          <p className="muted">
            Please contact the pharmacy to confirm availability before visiting.
          </p>
          <div className="table-wrap">
            <table>
              <caption>
                {total} medicine{total === 1 ? "" : "s"}
                {search.q ? " matching your search" : ""}
              </caption>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Pack size</th>
                  <th>Availability</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map((m) => (
                  <tr key={m.id}>
                    <th scope="row">{m.name}</th>
                    <td>{m.pack || "?"}</td>
                    <td>
                      <span className={m.inStock ? "available" : "unavailable"}>
                        {m.inStock ? "In stock" : "Out of stock"}
                      </span>
                    </td>
                    <td>
                      {m.price === null
                        ? "Ask pharmacy"
                        : new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: "INR",
                          }).format(Number(m.price))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!medicines.length && (
              <p className="empty">
                No medicines found. Contact the pharmacy for stock enquiries.
              </p>
            )}
          </div>
          <nav className="pager" aria-label="Inventory pages">
            {page > 1 && <a href={href(page - 1)}>Previous</a>}
            <span>Page {page}</span>
            {page * 30 < total && <a href={href(page + 1)}>Next</a>}
          </nav>
        </section>
        <section id="about">
          <h2>About our pharmacy</h2>
          <div className="disclosures">
            {licences.map((l) => (
              <article key={"l" + l.id}>
                <h3>Drug licence</h3>
                <dl>
                  <dt>Licence number</dt>
                  <dd>{l.number}</dd>
                  <dt>Licence holder</dt>
                  <dd>{l.holder}</dd>
                  {l.premises && (
                    <>
                      <dt>Registered premises</dt>
                      <dd>{l.premises}</dd>
                    </>
                  )}
                </dl>
              </article>
            ))}
            {pharmacists.map((p) => (
              <article key={"p" + p.id}>
                {p.photo && (
                  <img src={p.photo} alt={p.name} width={80} height={80} />
                )}
                <h3>Registered pharmacist</h3>
                <p>{p.name}</p>
                <p>{p.qualification}</p>
                <p>Registration ? {p.registration}</p>
              </article>
            ))}
          </div>
          {!licences.length && !pharmacists.length && (
            <p>Contact the pharmacy for licence and pharmacist information.</p>
          )}
        </section>
      </main>
      <footer>
        <span>
          {store.name} ? {store.city}
        </span>
        <span>Website powered by Kemisto</span>
      </footer>
    </div>
  );
}
