export type RegionTick = {
  status: "up" | "down" | "pending" | string | null;
  response_time_ms: string | null;
  time: string | null;
  region: {
    id: string;
    name: string | null;
  };
};

export type WebsiteOverview = {
  id: string;
  url: string;
  timeadded: string;
  regions: RegionTick[];
};

export type OverviewResponse = {
  email: string;
  data: WebsiteOverview[];
};

export type MonitorTick = {
  status: "up" | "down" | "pending" | string;
  response_time_ms: string;
  time: string;
};

export type MonitorRegion = {
  region_id: string;
  region_name: string;
  ticks: MonitorTick[];
};

export type MonitorResponse = {
  message: string;
  data: MonitorRegion[];
};
