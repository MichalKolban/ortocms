export type Course = {
  id: string;
  name: string;
  description: string | null;
  date: string;
  total_seats: number;
  available_seats: number;
  price: number; // w groszach
  created_at: string;
};
