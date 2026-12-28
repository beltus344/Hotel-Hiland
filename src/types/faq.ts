export interface FAQ {
  id: string;
  question: string;
  answer: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface FAQInput {
  question: string;
  answer: string;
  is_active: boolean;
  display_order: number;
}
