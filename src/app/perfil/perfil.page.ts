import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonButton } from '@ionic/angular';
import { ParkingService } from '../services/parking';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  imports: [IonContent, IonHeader, IonToolbar, IonTitle, IonButton],
})
export class PerfilPage {
  nombre = signal('');
  email = signal('');

  constructor(private parking: ParkingService, private router: Router) {}

  async ionViewWillEnter() {
    const u = await this.parking.usuarioActual();
    this.nombre.set(u?.user_metadata?.['nombre'] ?? 'Usuario');
    this.email.set(u?.email ?? '');
  }

  async salir() {
    await this.parking.salir();
    this.router.navigateByUrl('/inicio', { replaceUrl: true });
  }

  irVehiculos() { this.router.navigateByUrl('/vehiculos'); }
}
