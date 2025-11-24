export enum Category {
  CULTURE = 'Culture',
  NATURE = 'Nature',
  FOOD = 'Food',
  RURAL = 'Rural',
}

export interface POI {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: Category;
  description: string;
  popularity: number; // 0-100
}

export interface ChartData {
  name: string;
  value: number;
}

export interface GISPlannerState {
  isLoading: boolean;
  result: string | null;
  error: string | null;
}

export enum ViewMode {
  DASHBOARD = 'dashboard',
  MAP = 'map',
  ANALYTICS = 'analytics',
  PLANNER = 'planner',
}