import Link from "next/link";
import Form from "next/form";
import { StoreIntro } from "../components/store-intro";
import { StoreContact, StoreFooter } from "../components/store-contact";
import { templateClass, telephone, type PublicStore } from "../lib/store";
import Tracker from "./tracker";
import {
  Cross,
  Search,
  Phone,
  ArrowUpRight,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { resolveStore } from "../lib/resolve";
export const dynamic = "force-dynamic";
type Listing = {
  store: PublicStore;
  medicines: {
    id: number;
    name: string;
    pack: string;
    inStock: boolean;
    price: string | null;
  }[];
  total: number;
  page: number;
  pageSize: number;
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
        <h1>We&apos;ll be back shortly.</h1>
        <p>
          This pharmacy&apos;s website is temporarily unavailable. Please try
          again in a few minutes.
        </p>
      </main>
    );
  }
  if (response.status === 404) notFound();
  if (!response.ok)
    return (
      <main className="notice">
        <h1>We couldn&apos;t load this pharmacy.</h1>
        <p>Please try again in a few minutes.</p>
      </main>
    );
  const {
    store,
    medicines,
    licences,
    pharmacists,
    total,
    page,
    pageSize = 8,
  }: Listing = await response.json();
  const href = (page: number) =>
    "?" +
    new URLSearchParams({ q: search.q || "", page: String(page) }) +
    "#stock";
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const visiblePages =
    totalPages <= 7
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : [
          ...new Set([
            1,
            totalPages,
            ...Array.from(
              { length: 5 },
              (_, index) =>
                Math.min(Math.max(page - 2, 2), totalPages - 5) + index,
            ),
          ]),
        ].sort((a, b) => a - b);
  return (
    <div className={"storefront " + templateClass(store.template)}>
      <a className="skip" href="#stock">
        Skip to medicine availability
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a className="store-name" href="/">
            {store.logo ? (
              <img src={store.logo} alt="" width={36} height={36} />
            ) : (
              <Cross size={25} aria-hidden="true" />
            )}{" "}
            {store.name}
          </a>
          <nav aria-label="Main navigation">
            <a href="#stock">Medicine availability</a>
            <a href="#about">Our pharmacy</a>
            <a href="#contact">Visit & contact</a>
          </nav>
          {store.phone && (
            <a className="header-call" href={telephone(store.phone)}>
              <Phone size={17} aria-hidden="true" />
              <span>Call us</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </header>
      <main>
        <Tracker />
        <StoreIntro store={store} />
        <section id="stock" className="stock-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Before you visit</p>
              <h2>Find what you need.</h2>
            </div>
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
          <Form className="search" action="/#stock" role="search">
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
          </Form>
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
                    <td>{m.pack || "Ask pharmacy"}</td>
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
          {total > 0 && (
            <nav className="pager" aria-label="Medicine result pages">
              {page > 1 ? (
                <Link href={href(page - 1)} prefetch={false} rel="prev">
                  Previous
                </Link>
              ) : (
                <span className="pager-disabled" aria-disabled="true">
                  Previous
                </span>
              )}
              {visiblePages.map((number, index) => (
                <span className="pager-item" key={number}>
                  {index > 0 && number - visiblePages[index - 1] > 1 && (
                    <span className="pager-gap" aria-hidden="true">
                      ...
                    </span>
                  )}
                  <Link
                    href={href(number)}
                    prefetch={false}
                    aria-label={"Page " + number}
                    aria-current={page === number ? "page" : undefined}
                  >
                    {number}
                  </Link>
                </span>
              ))}
              {page < totalPages ? (
                <Link href={href(page + 1)} prefetch={false} rel="next">
                  Next
                </Link>
              ) : (
                <span className="pager-disabled" aria-disabled="true">
                  Next
                </span>
              )}
            </nav>
          )}
        </section>
        <section id="about" className="about-section">
          <div className="about-intro">
            <div>
              <p className="eyebrow">People & pharmacy</p>
              <h2>Know your pharmacy.</h2>
            </div>
            <p>
              Our published licence and pharmacist details, together in one
              place.
            </p>
          </div>
          <div className="disclosures">
            {licences.map((l) => (
              <article key={"l" + l.id}>
                <ShieldCheck size={24} aria-hidden="true" />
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
                  <img
                    src={p.photo}
                    alt={p.name}
                    width={80}
                    height={80}
                    loading="lazy"
                  />
                )}
                <UserRound size={24} aria-hidden="true" />
                <h3>Registered pharmacist</h3>
                <p>{p.name}</p>
                <p>{p.qualification}</p>
                <p>Registration: {p.registration}</p>
              </article>
            ))}
          </div>
          {!licences.length && !pharmacists.length && (
            <p>Contact the pharmacy for licence and pharmacist information.</p>
          )}
        </section>
        <StoreContact store={store} />
      </main>
      <StoreFooter store={store} />
    </div>
  );
}
