import { WebsiteOverview } from "../lib/types";

export function WebsiteCard({ website }: { website: WebsiteOverview }) {
  const total = website.regions.length;
  const downCount = website.regions.filter((region) => region.status === "down").length;
  const upCount = website.regions.filter((region) => region.status === "up").length;
  const status = downCount > 0 ? "Degraded" : upCount > 0 ? "Healthy" : "Pending";

  return (
    <article className="website-card">
      <div className="card-head">
        <h3>{website.url}</h3>
        <span className={`chip ${status.toLowerCase()}`}>{status}</span>
      </div>
      <p className="card-meta">Added {new Date(website.timeadded).toLocaleString()}</p>
      <div className="stat-row">
        <span>Regions tracked: {total}</span>
        <span>Down: {downCount}</span>
      </div>
    </article>
  );
}
