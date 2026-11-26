export type Estado = 'disponible' | 'ocupado' | 'reservado';

export interface Centro { id: number; nombre: string; ciudad: string; }
export interface Piso { id: number; centro_id: number; numero: number; }

export interface Espacio {
  id: number; piso_id: number; zona: string; codigo: string; tipo: string;
  dimensiones: string; cerca_ascensor: boolean; estado: Estado;
  fila: number; columna: number; imagen_url: string | null;
}

export interface EspacioDetalle extends Espacio {
  pisos: { numero: number; centros_comerciales: { nombre: string } };
}

export interface Vehiculo {
  id: number; placa: string; marca: string; modelo: string; color: string;
}

export interface Registro {
  id: number; tipo: 'estacionado' | 'reservado'; created_at: string;
  liberado_at: string | null;
  espacio_id: number;
  placa: string | null;
  espacios: { codigo: string; zona: string; pisos: { numero: number } };
}

export interface RegistroActivo {
  id: number;
  tipo: 'estacionado' | 'reservado';
  placa: string | null;
  vehiculos: { placa: string; marca: string; modelo: string; color: string } | null;
}
