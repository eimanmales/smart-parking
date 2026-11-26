import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonButton, IonSelect, IonSelectOption, ToastController } from '@ionic/angular';
import { ParkingService } from '../services/parking';
import { EspacioDetalle, Vehiculo } from '../models/parking';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  styleUrls: ['./detalle.page.scss'],
  imports: [IonContent, IonButton, IonSelect, IonSelectOption],
})
export class DetallePage implements OnInit {
  espacio = signal<EspacioDetalle | null>(null);
  vehiculos = signal<Vehiculo[]>([]);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    protected parking: ParkingService,   // protected: la plantilla lee el vehículo activo
    private toastCtrl: ToastController
  ) {}

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    try {
      this.espacio.set(await this.parking.getEspacio(id));
    } catch (err) {
      console.error('Error al cargar el espacio:', err);
    }
  }

  // Se ejecuta cada vez que se entra a la pantalla (también al volver desde "Mis vehículos")
  async ionViewWillEnter() {
    try {
      const lista = await this.parking.getVehiculos();
      this.vehiculos.set(lista);
      if (!lista.some(v => v.id === this.parking.vehiculoActivoId())) {
        this.parking.seleccionarVehiculo(lista[0]?.id ?? null);
      }
    } catch (err) {
      console.error('Error al cargar los vehículos:', err);
    }
  }

  elegirVehiculo(ev: CustomEvent) {
    this.parking.seleccionarVehiculo(Number(ev.detail.value));
  }

  irVehiculos() {
    this.router.navigateByUrl('/vehiculos');
  }

  volver() {
    this.router.navigateByUrl('/mapa');
  }

  comoLlegar() {
    if (!this.parking.vehiculoActivoId()) {
      this.mostrar('Registra y selecciona un vehículo primero', 'danger');
      return;
    }
    this.router.navigate(['/navegacion', this.espacio()!.id]);
  }

  async reservar() {
    const vehiculoId = this.parking.vehiculoActivoId();
    if (!vehiculoId) {
      this.mostrar('Registra y selecciona un vehículo primero', 'danger');
      return;
    }
    try {
      await this.parking.reservar(this.espacio()!.id, vehiculoId);
      this.mostrar('Espacio reservado correctamente');
      this.espacio.update(e => e && { ...e, estado: 'reservado' });
    } catch (err: any) {
      this.mostrar(err.message ?? 'No se pudo reservar', 'danger');
    }
  }

  private async mostrar(mensaje: string, color: 'success' | 'danger' = 'success') {
    const t = await this.toastCtrl.create({ message: mensaje, duration: 2000, position: 'top', color });
    await t.present();
  }
}
