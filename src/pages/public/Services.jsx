import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { api, listOf } from "../../api/client";
import { Empty, PageHeader, PageLoader } from "../../components/ui";
import { usePageMeta } from "../../hooks/usePublic";
import { ServiceCard } from "./Home";

const SORTS = [["", "Recommended"], ["price", "Price: low to high"], ["-price", "Price: high to low"], ["name", "Name: A to Z"]];

export default function Services() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") || "";
  const cats = useQuery({ queryKey: ["categories"], queryFn: () => api.get("/categories/").then((r) => r.data) });
  const { data, isLoading } = useQuery({
    queryKey: ["services", q, category],
    queryFn: () => api.get(`/services/?page_size=100&q=${encodeURIComponent(q)}${category ? `&category=${category}` : ""}`).then((r) => listOf(r.data)),
  });
  const catName = (cats.data || []).find((c) => String(c.id) === category)?.name;
  usePageMeta(q ? `Search: ${q}` : catName || "All services", catName ? `Book verified ${catName.toLowerCase()} professionals near you on Homigo.` : undefined);
  const sorted = useMemo(() => {
    const list = [...(data || [])];
    const price = (s) => (s.starting_price === null || s.starting_price === undefined ? Infinity : Number(s.starting_price));
    if (sort === "price") list.sort((a, b) => price(a) - price(b));
    if (sort === "-price") list.sort((a, b) => (price(b) === Infinity ? -1 : price(a) === Infinity ? 1 : price(b) - price(a)));
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [data, sort]);
  const set = (k, v) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    setParams(p);
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <PageHeader title={catName || "All services"} subtitle="Book verified professionals near you" />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input className="input sm:max-w-xs" type="search" placeholder="Search services..." defaultValue={q} onKeyDown={(e) => e.key === "Enter" && set("q", e.target.value)} aria-label="Search services" />
        <select className="input sm:ml-auto sm:w-52" value={sort} onChange={(e) => set("sort", e.target.value)} aria-label="Sort services">
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="mb-6 -mx-4 overflow-x-auto px-4">
        <div className="flex gap-2 sm:flex-wrap">
          <button className={`btn-sm btn shrink-0 ${!category ? "bg-brand-600 text-white" : "border bg-white"}`} onClick={() => set("category", "")}>All</button>
          {(cats.data || []).map((c) => (
            <button key={c.id} className={`btn-sm btn shrink-0 ${String(c.id) === category ? "bg-brand-600 text-white" : "border bg-white"}`} onClick={() => set("category", c.id)}>
              {c.name}
            </button>
          ))}
        </div>
      </div>
      {!isLoading && sorted.length > 0 && <p className="mb-3 text-sm text-slate-500">{sorted.length} service{sorted.length > 1 ? "s" : ""}</p>}
      {isLoading ? <PageLoader /> : data.length === 0 ? <Empty title="No services found" text="Try another search word." /> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {sorted.map((s) => <ServiceCard key={s.id} s={s} />)}
        </div>
      )}
    </div>
  );
}
