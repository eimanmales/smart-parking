import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonModal,
         AlertController, ToastController } from '@ionic/angular';
import { ParkingService } from '../services/parking';
import { Vehiculo } from '../models/parking';

@Component({
  selector: 'app-vehiculos',
  templateUrl: './vehiculos.page.html',
  styleUrls: ['./vehiculos.page.scss'],
  imports: [IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonModal],
})
export class VehiculosPage {
  protected parking = inject(ParkingService);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);

  vehiculos = signal<Vehiculo[]>([]);
  modalAbierto = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  error = signal('');

  placa = signal('');
  marca = signal('');
  modelo = signal('');
  color = signal('');

  async ionViewWillEnter() {
    await this.cargar();
  }

  private async cargar() {
    try {
      const lista = await this.parking.getVehiculos();
      this.vehiculos.set(lista);
      // Si el vehículo activo ya no existe, se elige el primero
      if (!lista.some(v => v.id === this.parking.vehiculoActivoId())) {
        this.parking.seleccionarVehiculo(lista[0]?.id ?? null);
      }
    } catch (err) {
      console.error('Error al cargar los vehículos:', err);
    }
  }

  volver() { this.router.navigateByUrl('/perfil'); }

  escribir(campo: 'placa' | 'marca' | 'modelo' | 'color', ev: Event) {
    this[campo].set((ev.target as HTMLInputElement).value);
  }

  nuevo() {
    this.editandoId.set(null);
    this.placa.set(''); this.marca.set(''); this.modelo.set(''); this.color.set('');
    this.error.set('');
    this.modalAbierto.set(true);
  }

  editar(v: Vehiculo) {
    this.editandoId.set(v.id);
    this.placa.set(v.placa); this.marca.set(v.marca);
    this.modelo.set(v.modelo); this.color.set(v.color);
    this.error.set('');
    this.modalAbierto.set(true);
  }

  cerrar() {
    this.modalAbierto.set(false);
    this.editandoId.set(null);
  }

  usar(v: Vehiculo) {
    this.parking.seleccionarVehiculo(v.id);
  }

  async guardar() {
    this.error.set('');
    const datos = {
      placa: this.placa().toUpperCase().replace(/[\s-]/g, ''),
      marca: this.marca().trim(),
      modelo: this.modelo().trim(),
      color: this.color().trim(),
    };

    if (!datos.placa || !datos.marca || !datos.modelo || !datos.color) {
      this.error.set('Completa todos los campos.');
      return;
    }
    if (!/^[A-Z0-9]{5,7}$/.test(datos.placa)) {
      this.error.set('La placa debe tener entre 5 y 7 letras o números (ej: ABC123).');
      return;
    }

    this.guardando.set(true);
    try {
      const id = this.editandoId();
      if (id === null) {
        const creado = await this.parking.crearVehiculo(datos);
        if (this.parking.vehiculoActivoId() === null) this.parking.seleccionarVehiculo(creado.id);
        this.mostrar('Vehículo guardado correctamente');
      } else {
        await this.parking.editarVehiculo(id, datos);
        this.mostrar('Vehículo actualizado correctamente');
      }
      this.cerrar();
      await this.cargar();
    } catch (err: any) {
      this.error.set(err?.code === '23505'
        ? 'Ya registraste un vehículo con esa placa.'
        : 'No se pudo guardar el vehículo. Inténtalo de nuevo.');
    } finally {
      this.guardando.set(false);
    }
  }

  async confirmarEliminar(v: Vehiculo) {
    const alerta = await this.alertCtrl.create({
      header: 'Eliminar vehículo',
      message: `¿Deseas eliminar el vehículo ${v.placa}?`,
      buttons: [
        { text: 'No', role: 'cancel' },
        { text: 'Sí, eliminar', handler: () => this.eliminar(v) },
      ],
    });
    await alerta.present();
  }

  private async eliminar(v: Vehiculo) {
    try {
      await this.parking.eliminarVehiculo(v.id);
      await this.cargar();
      this.mostrar('Vehículo eliminado correctamente');
    } catch (err: any) {
      this.mostrar(err?.message ?? 'No se pudo eliminar el vehículo', 'danger');
    }
  }

  private async mostrar(mensaje: string, color: 'success' | 'danger' = 'success') {
    const t = await this.toastCtrl.create({ message: mensaje, duration: 2200, position: 'top', color });
    await t.present();
  }
}
