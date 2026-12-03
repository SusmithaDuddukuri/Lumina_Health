"use client";

import { useMemo, useState } from "react";
import { appointments } from "@/lib/data/mock";

type FeatureRow = {
  Name: string;
  Detail: string;
  Category: string;
};

const rows: FeatureRow[] = Array.from(new Set(appointments.map(a => a.doctorName))).map(name => ({Name:name,Detail:appointments.filter(a => a.doctorName===name).length+" appointments",Category:"Provider"}));

export default function FeaturePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const categories = Array.from(new Set(rows.map(row => row.Category))).sort();

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter(row => {
      const textMatch = !term ||
        (row.Name + " " + row.Detail + " " + row.Category).toLowerCase().includes(term);
      const categoryMatch = category === "all" || row.Category === category;
      return textMatch && categoryMatch;
    });
  }, [query, category]);

  function exportCsv() {
    const data = [
      ["Name", "Details", "Category"],
      ...filtered.map(row => [row.Name, row.Detail, row.Category])
    ];
    const csv = data.map(row =>
      row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(",")
    ).join("\r\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "provider-appointment-summary.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-white">Provider appointment summary</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Search, filter and export the available Lumina Health demo records.
        </p>
      </header>

      <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search records..."
            aria-label="Search records"
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
          />
          <select
            value={category}
            onChange={event => setCategory(event.target.value)}
            aria-label="Filter records by category"
            className="rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
          >
            <option value="all">All categories</option>
            {categories.map(item => <option key={item} value={item}>{item}</option>)}
          </select>
          <button
            onClick={exportCsv}
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
          >
            Export CSV
          </button>
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          Showing {filtered.length} of {rows.length} records
        </p>
      </section>

      <section className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-800">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Category</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {filtered.map((row, index) => (
              <tr key={index}>
                <td className="px-4 py-3 font-medium">{row.Name}</td>
                <td className="px-4 py-3">{row.Detail}</td>
                <td className="px-4 py-3">{row.Category}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-zinc-500">
                  No matching records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
