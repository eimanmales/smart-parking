import { Injectable, signal } from '@angular/core';

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Centro, Espacio, EspacioDetalle, Piso, Registro, RegistroActivo, Vehiculo } from '../models/parking';
@Injectable({ providedIn: 'root' })
export class ParkingService {
  private sb: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseKey);

  private sesionLista: Promise<void> | null = null;

  /** Restaura la sesión guardada en el dispositivo (ya no crea sesiones anónimas). */
  iniciarSesion(): Promise<void> {
    if (!this.sesionLista) {
      this.sesionLista = this.sb.auth.getSession().then(() => {});
    }
    return this.sesionLista;
  }

  async haySesion(): Promise<boolean> {
    const { data } = await this.sb.auth.getSession();
    const s = data.session;
    return !!s && !s.user.is_anonymous;   // una sesión anónima vieja no cuenta
  }

  async usuarioActual() {
    const { data } = await this.sb.auth.getSession();
    return data.session?.user ?? null;
  }

  /** Devuelve true si quedó con sesión; false si debe confirmar el correo primero. */
  async registrar(nombre: string, email: string, password: string): Promise<boolean> {
    const { data, error } = await this.sb.auth.signUp({
      email, password, options: { data: { nombre } },
    });
    if (error) throw error;
    return !!data.session;
  }

  async ingresar(email: string, password: string) {
    const { error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async salir() {
    this.seleccionarVehiculo(null);
    await this.sb.auth.signOut();
  }

  async getCentros(): Promise<Centro[]> {
    const { data, error } = await this.sb.from('centros_comerciales').select('*').order('nombre');
    if (error) throw error;
    return data;
  }

  async getPisos(centroId: number): Promise<Piso[]> {
    const { data, error } = await this.sb.from('pisos').select('*')
      .eq('centro_id', centroId).order('numero');
    if (error) throw error;
    return data;
  }

  async getEspacios(pisoId: number): Promise<Espacio[]> {
    const { data, error } = await this.sb.from('espacios').select('*')
      .eq('piso_id', pisoId).order('fila').order('columna');
    if (error) throw error;
    return data;
  }

  async getEspacio(id: number): Promise<EspacioDetalle> {
    const { data, error } = await this.sb.from('espacios')
      .select('*, pisos(numero, centros_comerciales(nombre))').eq('id', id).single();
    if (error) throw error;
    return data as unknown as EspacioDetalle;
  }

  async estacionar(espacioId: number, vehiculoId: number | null) {
    await this.iniciarSesion();
    const { error } = await this.sb.rpc('estacionar_espacio',
      { p_espacio_id: espacioId, p_vehiculo_id: vehiculoId });
    if (error) throw error;
  }

  async reservar(espacioId: number, vehiculoId: number | null) {
    await this.iniciarSesion();
    const { error } = await this.sb.rpc('reservar_espacio',
      { p_espacio_id: espacioId, p_vehiculo_id: vehiculoId });
    if (error) throw error;
  }

  async getHistorial(): Promise<Registro[]> {
    await this.iniciarSesion();
    const { data, error } = await this.sb.from('registros')
      .select('id, tipo, created_at, liberado_at, espacio_id, placa, espacios(codigo, zona, pisos(numero))')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as unknown as Registro[];
  }

  async liberar(registroId: number) {
    await this.iniciarSesion();
    const { error } = await this.sb.rpc('liberar_espacio', { p_registro_id: registroId });
    if (error) throw error;
  }

  // Tiempo real: avisa cuando cambia un espacio del piso
  suscribirPiso(pisoId: number, cb: (e: Espacio) => void) {
    return this.sb.channel('piso-' + pisoId)
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'espacios', filter: `piso_id=eq.${pisoId}` },
        (p) => cb(p.new as Espacio))
      .subscribe();
  }

  quitarCanal(canal: any) { this.sb.removeChannel(canal); }

  // El pasillo está después de la fila 2; la entrada queda a la izquierda del pasillo
  filaVisual(e: Espacio): number { return e.fila <= 2 ? e.fila - 1 : e.fila; }

  // ---------- Vehículos ----------
  vehiculoActivoId = signal<number | null>(this.leerActivo());

  private leerActivo(): number | null {
    try {
      const v = localStorage.getItem('vehiculo_activo');
      return v ? Number(v) : null;
    } catch { return null; }
  }

  seleccionarVehiculo(id: number | null) {
    this.vehiculoActivoId.set(id);
    try {
      if (id === null) localStorage.removeItem('vehiculo_activo');
      else localStorage.setItem('vehiculo_activo', String(id));
    } catch { /* sin almacenamiento disponible */ }
  }

  private readonly colsVehiculo = 'id, placa, marca, modelo, color';

  async getVehiculos(): Promise<Vehiculo[]> {
    await this.iniciarSesion();
    const { data, error } = await this.sb.from('vehiculos')
      .select(this.colsVehiculo).order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async crearVehiculo(v: Omit<Vehiculo, 'id'>): Promise<Vehiculo> {
    await this.iniciarSesion();
    const { data, error } = await this.sb.from('vehiculos')
      .insert(v).select(this.colsVehiculo).single();
    if (error) throw error;
    return data;
  }

  async editarVehiculo(id: number, v: Omit<Vehiculo, 'id'>): Promise<Vehiculo> {
    await this.iniciarSesion();
    const { data, error } = await this.sb.from('vehiculos')
      .update(v).eq('id', id).select(this.colsVehiculo).single();
    if (error) throw error;
    return data;
  }

  async eliminarVehiculo(id: number) {
    await this.iniciarSesion();
    const { data, error } = await this.sb.from('vehiculos').delete().eq('id', id).select('id');
    if (error) throw error;
    if (!data.length) {
      throw new Error('No puedes eliminar un vehículo que está reservado o estacionado.');
    }
  }

  async getRegistroActivo(espacioId: number): Promise<RegistroActivo | null> {
  await this.iniciarSesion();
  const { data, error } = await this.sb.from('registros')
    .select('id, tipo, placa, vehiculos(placa, marca, modelo, color)')
    .eq('espacio_id', espacioId)
    .is('liberado_at', null)
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as RegistroActivo | null;
}
}


