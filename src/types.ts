export interface Lead {
  id: string;
  name: string;
  phone: string;
  address: string;
  website: string;
  rating: number;
  reviewsCount: number;
  category: string;
  city: string;
  extractedAt: string;
  searchTerm: string;
}

export interface ExtractionSession {
  id: string;
  searchTerm: string;
  limit: number;
  status: 'running' | 'completed' | 'failed';
  progress: number; // 0 to 100
  totalExtracted: number;
  createdAt: string;
}

export interface DashboardStats {
  totalLeads: number;
  totalExtractions: number;
  leadsWithPhone: number;
  averageRating: number;
  categoryDistribution: { name: string; value: number }[];
  cityDistribution: { name: string; value: number }[];
  recentLeads: Lead[];
}
