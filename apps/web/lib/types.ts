export type ApiMessage = {
  message?: string;
};

export type RegionStatus = {
  status: string | null;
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
  regions: RegionStatus[];
};

export type OverviewResponse = {
  email: string;
  data: WebsiteOverview[];
};

export type Tick = {
  status: string;
  response_time_ms: string;
  time: string;
};

export type RegionTicks = {
  region_id: string;
  region_name: string;
  ticks: Tick[];
};

export type MonitorResponse = ApiMessage & {
  data: RegionTicks[];
};

export type WebsiteRecord = {
  id: string;
  url: string;
  timeadded: string;
  owner_id: string;
};

export type AddWebsiteResponse = ApiMessage & {
  data?: WebsiteRecord;
};
