import { Component, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonButton } from '@ionic/angular';
import { ParkingService } from '../services/parking';
import { Centro } from '../models/parking';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  imports: [IonContent, IonButton],
})
export class InicioPage {
  centros = signal<Centro[]>([]);
  busqueda = signal('');
  enfocado = signal(false);

  // Sin texto muestra todos los centros; con texto filtra por nombre o ciudad
  sugerencias = computed(() => {
    const t = this.normalizar(this.busqueda());
    if (!t) return this.centros();
    return this.centros().filter(c => this.normalizar(`${c.nombre} ${c.ciudad}`).includes(t));
  });

  constructor(private router: Router, private parking: ParkingService) {}

  async ionViewWillEnter() {
    this.busqueda.set('');
    this.enfocado.set(false);
    try {
      this.centros.set(await this.parking.getCentros());
    } catch (err) {
      console.error('Error al cargar los centros:', err);
    }
  }

  alEscribir(ev: Event) {
    this.busqueda.set((ev.target as HTMLInputElement).value);
  }

  alSalir() {
    // pequeña espera para que el toque sobre una sugerencia alcance a registrarse
    setTimeout(() => this.enfocado.set(false), 150);
  }

  elegir(c: Centro) {
    this.busqueda.set('');
    this.enfocado.set(false);
    this.router.navigate(['/mapa'], { queryParams: { centro: c.id } });
  }

  alEnfocar(ev: Event) {
    this.enfocado.set(true);
    (ev.target as HTMLInputElement).select();
  }

  verDisponibilidad() {
    const lista = this.sugerencias();
    if (this.busqueda().trim() && lista.length) {
      this.elegir(lista[0]);
    } else {
      this.router.navigateByUrl('/mapa');
    }
  }

  private normalizar(s: string): string {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

}
