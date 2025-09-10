// User types
export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  healthProfile?: HealthProfile;
  subscriptionStatus?: 'free' | 'premium';
  points: number;
  joinedDate: string;
  preferences?: UserPreferences;
};

export type UserPreferences = {
  notifications: boolean;
  emailUpdates: boolean;
  darkMode: boolean;
  language: string;
};

// Health Profile types
export type HealthProfile = {
  id: string;
  userId: string;
  after_meals?: string;
  age?: string;
  gender?: string;
  health_concerns?: string[];
  ingredient_types?: string;
  lifestyle?: string;
  motivation?: string;
  prep_time?: string;
  remedies_before?: string;
  symptoms_often?: string[];
  wake_feeling?: string;
  completedAt: string;
  createdAt: string;
  updatedAt: string;
};

// Content types
export type Article = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  publishedDate: string;
  readTime: number;
  image: string;
  tags: string[];
  category: string;
  isPremium: boolean;
};

// Enhanced eBook types for purchase and subscription features
export type Ebook = {
  id: string;
  title: string;
  author: string;
  description: string;
  coverImage: string;
  pageCount: number;
  publishedDate: string;
  price: number;
  isPremium: boolean;
  category: string;
  tags: string[];
  fileUrl?: string; // For downloaded content
  previewUrl?: string; // For sample content
  rating?: number;
  reviewCount?: number;
  fileSize?: number; // In MB
  format?: 'pdf' | 'epub' | 'mobi';
  language?: string;
  isbn?: string;
};

// eBook purchase and access types
export type EbookPurchase = {
  id: string;
  userId: string;
  ebookId: string;
  purchaseDate: string;
  price: number;
  paymentMethod: 'stripe' | 'subscription';
  stripePaymentIntentId?: string;
  downloadCount: number;
  maxDownloads: number;
  expiryDate?: string; // For subscription-based access
};

export type EbookAccess = {
  ebookId: string;
  hasAccess: boolean;
  accessType: 'purchased' | 'subscription' | 'preview';
  purchaseDate?: string;
  expiryDate?: string;
  downloadUrl?: string;
  remainingDownloads?: number;
};

export type Recipe = {
  id: string;
  title: string;
  description: string;
  image: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  ingredients: Ingredient[];
  instructions: RecipeInstruction[];
  nutritionFacts: NutritionFacts;
  tags: string[];
  category: string;
  isPremium: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  rating?: number;
  reviewCount?: number;
  author?: string;
  publishedDate?: string;
  equipment?: string[];
  tips?: string[];
  videoUrl?: string;
};

// Enhanced instruction type for interactive features
export type RecipeInstruction = {
  step: number;
  instruction: string;
  duration?: number; // Duration in minutes for timer functionality
  temperature?: string;
  image?: string;
  tips?: string[];
};

// Recipe access and sharing types
export type RecipeAccess = {
  recipeId: string;
  hasAccess: boolean;
  accessType: 'free' | 'weekly_free' | 'premium';
  accessDate?: string;
  expiryDate?: string;
};

export type RecipeShare = {
  id: string;
  recipeId: string;
  userId: string;
  platform: 'instagram' | 'facebook' | 'twitter' | 'whatsapp' | 'link';
  shareDate: string;
  shareUrl: string;
  imageUrl: string;
  title: string;
  description: string;
};

export type Ingredient = {
  name: string;
  amount: number;
  unit: string;
};

export type NutritionFacts = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
};

export type Webinar = {
  id: string;
  title: string;
  description: string;
  presenter: string;
  date: string;
  duration: number;
  image: string;
  tags: string[];
  isPremium: boolean;
  registrationUrl?: string;
  recordingUrl?: string;
};

// Community types
export type ForumCategory = {
  id: string;
  name: string;
  description: string;
  icon: string;
  topicCount: number;
};

export type ForumTopic = {
  id: string;
  categoryId: string;
  title: string;
  content: string;
  author: User;
  createdAt: string;
  updatedAt: string;
  replyCount: number;
  viewCount: number;
  isPinned: boolean;
};

export type ForumReply = {
  id: string;
  topicId: string;
  content: string;
  author: User;
  createdAt: string;
  updatedAt: string;
  isAnswer: boolean;
  likes: number;
};

// Remedy Log types
export type RemedyLog = {
  id: string;
  userId: string;
  remedyId: string;
  remedyType: 'recipe' | 'supplement' | 'practice';
  date: string;
  notes: string;
  rating: number;
  symptoms: string[];
  effectiveness: 'poor' | 'fair' | 'good' | 'excellent';
};

export type RemedyReminder = {
  id: string;
  userId: string;
  remedyId: string;
  remedyType: 'recipe' | 'supplement' | 'practice';
  remedyName: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  time: string;
  days?: number[];
  isActive: boolean;
};

// Legacy Product type - removed to avoid duplication
// Use the comprehensive Product type defined in Store and Shopping Cart types section

// Subscription types
export type Subscription = {
  id: string;
  userId: string;
  plan: 'monthly' | 'annual';
  status: 'active' | 'canceled' | 'expired';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  price: number;
};

// Referral types
export type Referral = {
  id: string;
  userId: string;
  code: string;
  usageCount: number;
  successCount: number;
  createdAt: string;
};

// AI Assistant types
export type AIMessage = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
};

// Store and Shopping Cart types
export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  salePrice?: number;
  images: string[];
  category: string;
  tags: string[];
  rating: number;
  reviewCount: number;
  vendor?: string;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  variants?: ProductVariant[];
  shopifyId?: string;
  shopifyHandle?: string;
  // Legacy fields for compatibility with existing mock data
  stockStatus?: 'in_stock' | 'low_stock' | 'out_of_stock';
  ingredients?: string[];
  benefits?: string[];
  usage?: string;
  isRecommended?: boolean;
};

export type ProductVariant = {
  id: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  sku?: string;
  weight?: number;
  options: { [key: string]: string }; // e.g., { "Size": "Large", "Color": "Blue" }
  shopifyId?: string; // Shopify variant ID for checkout creation
};

export type CartItem = {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
  price: number;
  product: Product;
  variant?: ProductVariant;
};

export type ShoppingCart = {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
};

export type Order = {
  id: string;
  userId: string;
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  shippingAddress: Address;
  billingAddress: Address;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
  shopifyOrderId?: string;
};

export type Address = {
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone?: string;
};

// Feed Content types - Shopify-based categories
export type FeedContentType = 'articles' | 'products' | 'news' | 'recipes';

export type FeedItem = {
  id: string;
  type: FeedContentType;
  title: string;
  excerpt: string;
  content?: string;
  image: string;
  images?: string[]; // Multiple images for gallery view
  publishedDate: string;
  author?: string;
  tags: string[];
  isPremium: boolean;
  shopifyId: string; // Always from Shopify now
  shopifyType: 'blog_post' | 'product' | 'page'; // Original Shopify content type
  readTime?: number;

  // Product-specific fields
  price?: number;
  salePrice?: number;
  productUrl?: string;
  vendor?: string;
  productType?: string;

  // Blog/Content-specific fields
  blogName?: string; // Which Shopify blog this came from
  priority?: 'low' | 'medium' | 'high';
  expiryDate?: string;

  // Enhanced content fields
  htmlContent?: string; // Full HTML content from Shopify
  metaDescription?: string;
  handle?: string; // Shopify handle for direct linking
};

// Shopify-specific types
export type ShopifyBlogPost = {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  created_at: string;
  updated_at: string;
  published_at: string;
  tags: string;
  image?: {
    url: string;
    alt_text?: string;
  };
  blog_id: string;
};

export type ShopifyProduct = {
  id: string;
  title: string;
  handle: string;
  body_html: string;
  vendor: string;
  product_type: string;
  created_at: string;
  updated_at: string;
  published_at: string;
  tags: string;
  images: Array<{
    id: string;
    src: string;
    alt?: string;
    width?: number;
    height?: number;
  }>;
  variants: Array<{
    id: string;
    price: string;
    compare_at_price?: string;
  }>;
};

export type ShopifyPage = {
  id: string;
  title: string;
  body_html: string;
  created_at: string;
  updated_at: string;
  published_at: string;
};