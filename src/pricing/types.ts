export type LangCode = 'en' | 'fr' | 'ar';
export type CurrencyCode = 'DZD' | 'USDT';

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
}

export type CategoryId =
  | 'website'
  | 'ecommerce'
  | 'webapp'
  | 'mobile'
  | 'uiux'
  | 'branding'
  | 'seo'
  | 'maintenance'
  | 'custom';

export interface ServiceCategory {
  id: CategoryId;
  label: LocalizedText;
  description: LocalizedText;
  supportsPages: boolean;
}

export interface ServiceOption {
  id: string;
  categoryId: CategoryId;
  label: LocalizedText;
  description: LocalizedText;
  basePriceDzd: number | null; // null indicates "By Quote"
  baseDays: number;
  projectTypeValue: string; // Maps to start-project.html <select id="p-type">
}

export interface DesignLevelOption {
  id: 'basic' | 'custom_template' | 'pro_uiux' | 'premium' | 'advanced_interactive';
  label: LocalizedText;
  description: LocalizedText;
  priceDzd: number;
  days: number;
}

export interface AddonOption {
  id: string;
  label: LocalizedText;
  description?: LocalizedText;
  priceDzd: number;
  days: number;
  included?: boolean;
}

export interface MultiplierOption {
  id: string;
  label: LocalizedText;
  description: LocalizedText;
  multiplier: number;
  daysFactor: number;
}

export interface RecurringOption {
  id: string;
  label: LocalizedText;
  description?: LocalizedText;
  priceDzd: number;
  billing: 'annual' | 'monthly' | 'none';
}

export interface PricingState {
  categoryId: CategoryId;
  serviceId: string;
  pagesCount: number;
  languages: string[]; // e.g. ['en', 'fr', 'ar']
  professionalTranslation: boolean;
  designLevelId: DesignLevelOption['id'];
  animations: string[];
  features: string[];
  deliveryApis: string[];
  payments: string[];
  complexityId: string;
  priorityId: string;
  domainIncluded: boolean;
  hostingId: string;
  maintenanceId: string;
}

export interface QuoteLineItem {
  key: string;
  label: LocalizedText;
  detail?: string;
  amountDzd: number | null;
  kind: 'one_time' | 'annual' | 'monthly';
}

export interface QuoteCalculation {
  service: ServiceOption;
  category: ServiceCategory;
  isByQuote: boolean;
  baseDzd: number | null;
  extraPagesCount: number;
  pagesCostDzd: number;
  extraLanguagesCount: number;
  languagesCostDzd: number;
  autoRtl: boolean;
  translationTierRateDzd: number;
  translationCostDzd: number;
  designLevel: DesignLevelOption;
  designCostDzd: number;
  animationsCostDzd: number;
  featuresCostDzd: number;
  deliveryApisCostDzd: number;
  paymentsCostDzd: number;
  oneTimeSubtotalDzd: number;
  complexityMultiplier: MultiplierOption;
  priorityMultiplier: MultiplierOption;
  afterComplexityDzd: number;
  oneTimeTotalDzd: number | null;
  oneTimeAddonsOnlyDzd: number;
  annualDomainDzd: number;
  annualHostingDzd: number;
  annualTotalDzd: number;
  monthlyMaintenanceDzd: number;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  lineItems: QuoteLineItem[];
}
