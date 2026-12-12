export type PublicStore = {
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  hours: string;
  openingHours?: import("./opening-hours").WeeklyHours | null;
  stockUpdatedAt: string | null;
  template: string;
  logo: string;
  storePhoto?: string;
};
export const templateNames = [
  "Emerald Healthcare",
  "Clinical Blue",
  "Premium Teal",
  "Modern Purple",
  "Minimal Navy",
  "Natural Olive",
  "Midnight Blue",
  "Forest After Dark",
  "Plum Night",
  "Warm Sand",
  "Coastal Sky",
  "Slate Studio",
];
export function templateClass(name: string) {
  return (
    "template-" +
    (templateNames.includes(name) ? name : templateNames[0])
      .toLowerCase()
      .replaceAll(" ", "-")
  );
}
export function telephone(phone: string) {
  return "tel:" + phone.replace(/[^+0-9]/g, "");
}
export function directions(store: PublicStore) {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      [store.name, store.address, store.city].filter(Boolean).join(", "),
    )
  );
}
