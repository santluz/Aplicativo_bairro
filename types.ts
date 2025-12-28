
export interface Client {
  id: string;
  name: string;
  whatsapp: string;
  neighborhood: string;
  createdAt: number;
}

export interface WorkingHours {
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
}

export interface Shop {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  segment: string;
  contact: string;
  instagram?: string;
  description?: string;
  photos: string[]; // base64 strings
  productPhotos: string[]; // base64 strings
  hours: WorkingHours;
  createdAt: number;
}

export type AppView = 'dashboard' | 'client-reg' | 'shop-reg' | 'shop-list' | 'edit-shop';
