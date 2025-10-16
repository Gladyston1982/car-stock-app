// types/vehicle.ts
export type Vehicle = {
  id: string;
  marca: string;
  modelo: string;
  ano: number | null;
  valor: number | null;
  ipva_pago: 0 | 1;
  vendido: 0 | 1;
  revisao: string | null;
  comentarios: string | null;
  cliente_nome: string | null;
  cliente_contato: string | null;
  created_at?: string | null;

  // imagens
  photo_url?: string | null;      // se algum dia usar Storage
  photo_base64?: string | null;   // 👈 novo (armazenado no Firestore)
};

export type VehicleInput = {
  marca: string;
  modelo: string;
  ano?: number | null;
  valor?: number | null;
  ipva_pago?: 0 | 1;
  vendido?: 0 | 1;
  revisao?: string | null;
  comentarios?: string | null;
  cliente_nome?: string | null;
  cliente_contato?: string | null;

  photo_url?: string | null;
  photo_base64?: string | null;   // 👈 novo
};
