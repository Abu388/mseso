export interface PublishedArticle {
  id: string;
  articleCode: string;
  title: string;
  content?: string;
  category: string;
  lastUpdated: string;
  status: 'Published' | 'Draft';
  viewsCount: number;
  helpfulRating: number;
  authorName?: string;
}

export interface KnowledgeBaseFeatureStep {
  stepNumber: string;
  description: string;
}
