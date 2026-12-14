const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
Module._extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
};
const { storeMetadata } = require("../lib/store-metadata.ts");
const { loadStoreListing } = require("../lib/store-listing.ts");

test("browser metadata uses only the current pharmacy name without a Kemisto suffix", () => {
  for (const name of ["LifeCare Pharmacy", "Kanpur Medicals"]) {
    const metadata = storeMetadata({
      name,
      description: "Store details",
      logo: "",
    });
    assert.deepEqual(metadata.title, { absolute: name });
    assert.equal(metadata.openGraph.title, name);
    assert.equal(metadata.description, "Store details");
  }
});
test("a pharmacy logo is used for every browser icon, with Kemisto assets only as fallback", () => {
  const logo = "data:image/png;base64,iVBORw0KGgo=";
  const own = storeMetadata({
    name: "LifeCare Pharmacy",
    description: "",
    logo,
  });
  assert.deepEqual(own.icons, { icon: logo, shortcut: logo, apple: logo });
  for (const store of [
    null,
    { name: "LifeCare Pharmacy", description: "", logo: "   " },
  ]) {
    assert.deepEqual(storeMetadata(store).icons, {
      icon: "/icon.svg",
      shortcut: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    });
  }
  assert.deepEqual(storeMetadata(null).title, { absolute: "Pharmacy website" });
});
test("request listing isolates pharmacy hosts, bounds search and keeps stock pagination", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    requests.push({ url: String(url), options });
    return Response.json({
      store: {
        name: String(url).includes("/kanpur?")
          ? "Kanpur Medicals"
          : "LifeCare Pharmacy",
      },
      medicines: [],
      page: 2,
      pageSize: 8,
    });
  });
  const a = await loadStoreListing("lifecare.localhost:3002", "para", "2");
  const b = await loadStoreListing(
    "kanpur.localhost:3002",
    "x".repeat(120),
    "invalid",
  );
  assert.equal(a.data.store.name, "LifeCare Pharmacy");
  assert.equal(b.data.store.name, "Kanpur Medicals");
  const first = new URL(requests[0].url),
    second = new URL(requests[1].url);
  assert.equal(first.pathname, "/public/stores/lifecare");
  assert.equal(first.searchParams.get("page"), "2");
  assert.equal(a.data.pageSize, 8);
  assert.equal(second.pathname, "/public/stores/kanpur");
  assert.equal(second.searchParams.get("q").length, 100);
  assert.equal(second.searchParams.get("page"), "1");
  assert(requests.every((r) => r.options.cache === "no-store"));
});
test("an unavailable or missing pharmacy cannot reuse another pharmacy's metadata", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 404 }),
  );
  const missing = await loadStoreListing("missing.localhost:3002", "", "1");
  assert.equal(missing.status, 404);
  assert.equal(missing.data, null);
  assert.deepEqual(storeMetadata(missing.data?.store).title, {
    absolute: "Pharmacy website",
  });
  globalThis.fetch.mock.restore();
  t.mock.method(globalThis, "fetch", async () => {
    throw Error("unavailable");
  });
  const failed = await loadStoreListing("lifecare.localhost:3002", "", "1");
  assert.equal(failed.status, 503);
  assert.equal(failed.unreachable, true);
  assert.equal(failed.data, null);
});
