export type Property = {
  id: string;
  title: string;
  deal: "rent" | "sale";
  category: string;
  city: string;
  area: string;
  address: string;
  station: string;
  walkMinutes: number;
  /** 賃料（月額・円）または販売価格（円） */
  price: number;
  managementFee: number;
  layout: string;
  sizeSqm: number;
  builtYear: number;
  features: string[];
  image: string;
  description: string;
  publishedAt: string;
};

export type Job = {
  id: string;
  title: string;
  company: string;
  category: string;
  employmentType: string;
  city: string;
  area: string;
  address: string;
  station: string;
  salaryType: "月給" | "時給" | "月額";
  salaryMin: number;
  salaryMax: number;
  remote: boolean;
  tags: string[];
  workingHours: string;
  holidays: string;
  image: string;
  description: string;
  requirements: string[];
  benefits: string[];
  publishedAt: string;
};

/** ヘッドレスCMS（microCMS などのリストAPI）と同じ形のレスポンス */
export type CmsListResponse<T> = {
  contents: T[];
  totalCount: number;
  offset: number;
  limit: number;
};

export type CmsEndpoint = "properties" | "jobs";
