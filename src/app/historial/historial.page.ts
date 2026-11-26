import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonButton,
         AlertController, ToastController } from '@ionic/angular';
import { ParkingService } from '../services/parking';
import { Registro } from '../models/parking';
import { BarraComponent } from '../components/barra/barra.component';

import { Router } from '@angular/router';

@Component({
  selector: 'app-historial',
  templateUrl: './historial.page.html',
  styleUrls: ['./historial.page.scss'],
  imports: [DatePipe, IonContent, IonHeader, IonToolbar, IonTitle, IonButton, BarraComponent],
})
export class HistorialPage {
  registros = signal<Registro[]>([]);

  constructor(
    private parking: ParkingService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  comoLlegar(r: Registro) {
    this.router.navigate(['/navegacion', r.espacio_id]);
  }

  async ionViewWillEnter() {
    await this.cargar();
  }

  private async cargar() {
    try {
      this.registros.set(await this.parking.getHistorial());
    } catch (err) {
      console.error('Error al cargar el historial:', err);
    }
  }

  async confirmarLiberar(r: Registro) {
    const esReserva = r.tipo === 'reservado';
    const alerta = await this.alertCtrl.create({
      header: esReserva ? 'Cancelar reserva' : 'Liberar espacio',
      message: `¿Deseas dejar disponible el espacio ${r.espacios.codigo}?`,
      buttons: [
        { text: 'No', role: 'cancel' },
        { text: 'Sí, liberar', handler: () => this.liberar(r) },
      ],
    });
    await alerta.present();
  }

  private async liberar(r: Registro) {
    try {
      await this.parking.liberar(r.id);
      await this.cargar();
      this.mostrar('Espacio liberado correctamente');
    } catch (err: any) {
      this.mostrar(err.message ?? 'No se pudo liberar el espacio', 'danger');
    }
  }

  private async mostrar(mensaje: string, color: 'success' | 'danger' = 'success') {
    const t = await this.toastCtrl.create({ message: mensaje, duration: 2000, position: 'top', color });
    await t.present();
  }
}
