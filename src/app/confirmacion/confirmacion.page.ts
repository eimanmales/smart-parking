import { Component, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonButton } from '@ionic/angular';
import { ParkingService } from '../services/parking';
import { EspacioDetalle, RegistroActivo } from '../models/parking';

@Component({
  selector: 'app-confirmacion',
  templateUrl: './confirmacion.page.html',
  styleUrls: ['./confirmacion.page.scss'],
  imports: [IonContent, IonButton],
})
export class ConfirmacionPage implements OnInit {
  espacio = signal<EspacioDetalle | null>(null);
  registro = signal<RegistroActivo | null>(null);

  // Si el vehículo se eliminó después, se usa la placa guardada en el registro
  placa = computed(() => this.registro()?.vehiculos?.placa ?? this.registro()?.placa ?? null);

  descripcionVehiculo = computed(() => {
    const v = this.registro()?.vehiculos;
    return v ? `${v.marca} ${v.modelo} · ${v.color}` : '';
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private parking: ParkingService
  ) {}

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    try {
      const [espacio, registro] = await Promise.all([
        this.parking.getEspacio(id),
        this.parking.getRegistroActivo(id).catch(() => null),   // si falla, igual se muestra el espacio
      ]);
      this.espacio.set(espacio);
      this.registro.set(registro);
    } catch (err) {
      console.error('Error al cargar la confirmación:', err);
    }
  }

  volver() {
    this.router.navigateByUrl('/inicio', { replaceUrl: true });
  }
}
