import { Component, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonButton, ToastController } from '@ionic/angular';
import { ParkingService } from '../services/parking';
import { Espacio, EspacioDetalle } from '../models/parking';

@Component({
  selector: 'app-navegacion',
  templateUrl: './navegacion.page.html',
  styleUrls: ['./navegacion.page.scss'],
  imports: [IonContent, IonButton],
})
export class NavegacionPage implements OnInit {
  espacio = signal<EspacioDetalle | null>(null);
  espaciosPiso = signal<Espacio[]>([]);

  ruta = computed(() => {
    const e = this.espacio();
    if (!e) return '';
    const x = e.columna + 0.5;
    const y = this.parking.filaVisual(e) + 0.5;
    return `0.5,2.5 ${x},2.5 ${x},${y}`;   // entrada → pasillo → espacio
  });

  constructor(private route: ActivatedRoute, private router: Router,
              protected parking: ParkingService, private toastCtrl: ToastController) {}

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    try {
      const e = await this.parking.getEspacio(id);
      this.espacio.set(e);
      this.espaciosPiso.set(await this.parking.getEspacios(e.piso_id));
    } catch (err) { console.error('Error al cargar la ruta:', err); }
  }

  async finalizar() {
    try {
      await this.parking.estacionar(this.espacio()!.id, this.parking.vehiculoActivoId());
      this.router.navigate(['/confirmacion', this.espacio()!.id], { replaceUrl: true });
    } catch (err: any) {
      const t = await this.toastCtrl.create({
        message: err.message ?? 'No se pudo registrar', duration: 2500, position: 'top', color: 'danger' });
      await t.present();
    }
  }
}
