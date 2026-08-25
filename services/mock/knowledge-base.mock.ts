import { PublishedArticle, KnowledgeBaseFeatureStep } from '@/types/knowledge-base';

export const mockFeatureSteps: KnowledgeBaseFeatureStep[] = [
  { stepNumber: '01', description: 'Draft and publish new articles' },
  { stepNumber: '02', description: 'Organize guides by category' },
  { stepNumber: '03', description: 'Review article performance and freshness' }
];

export const mockPublishedArticles: PublishedArticle[] = [
  {
    id: 'kb-art-1',
    articleCode: 'KB-101',
    title: 'Troubleshooting Common Issues',
    content: 'Step-by-step diagnostic guide for resolving network latency, auth cookie expiration, and device telemetry sync errors.',
    category: 'Troubleshooting',
    lastUpdated: 'Updated today',
    status: 'Published',
    viewsCount: 1420,
    helpfulRating: 98,
    authorName: 'Maya Chen'
  },
  {
    id: 'kb-art-2',
    articleCode: 'KB-102',
    title: 'Getting Started Guide',
    content: 'Comprehensive onboarding walkthrough for setting up company profiles, inviting team members, and configuring role hierarchies.',
    category: 'Onboarding',
    lastUpdated: 'Updated 2 days ago',
    status: 'Published',
    viewsCount: 2850,
    helpfulRating: 95,
    authorName: 'Jordan Lee'
  },
  {
    id: 'kb-art-3',
    articleCode: 'KB-103',
    title: 'Platform Status Updates',
    content: 'Live status indicators and scheduled maintenance windows for API endpoints, webhook subscriptions, and real-time websockets.',
    category: 'System Status',
    lastUpdated: 'Updated 1 week ago',
    status: 'Published',
    viewsCount: 940,
    helpfulRating: 91,
    authorName: 'Alex Vance'
  },
  {
    id: 'kb-art-4',
    articleCode: 'KB-104',
    title: 'Managing access permissions',
    content: 'Best practices for configuring zone access levels, defining emergency override policies, and auditing staff badge permissions.',
    category: 'Security',
    lastUpdated: 'Updated Mar 12, 2025',
    status: 'Published',
    viewsCount: 680,
    helpfulRating: 97,
    authorName: 'Maya Chen'
  },
  {
    id: 'kb-art-5',
    articleCode: 'KB-105',
    title: 'Draft: Single Sign-On (SSO) SAML Integration',
    content: 'Internal draft detailing Okta and Azure AD SAML 2.0 configuration parameters and assertion attributes.',
    category: 'Security',
    lastUpdated: 'Updated 3 hours ago',
    status: 'Draft',
    viewsCount: 120,
    helpfulRating: 88,
    authorName: 'Jordan Lee'
  }
];

export const fetchKnowledgeBaseData = async () => {
  return new Promise<{
    steps: KnowledgeBaseFeatureStep[];
    articles: PublishedArticle[];
  }>((resolve) => {
    setTimeout(() => {
      resolve({
        steps: mockFeatureSteps,
        articles: mockPublishedArticles
      });
    }, 300);
  });
};

export const createArticleApi = async (
  title: string,
  category?: string,
  content?: string,
  status?: 'Published' | 'Draft'
): Promise<PublishedArticle> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newArt: PublishedArticle = {
        id: `kb-art-${Date.now()}`,
        articleCode: `KB-${Math.floor(100 + Math.random() * 900)}`,
        title,
        content: content || 'No content written yet.',
        category: category || 'General',
        lastUpdated: 'Just now',
        status: status || 'Published',
        viewsCount: 0,
        helpfulRating: 100,
        authorName: 'You (Editor)'
      };
      resolve(newArt);
    }, 300);
  });
};
