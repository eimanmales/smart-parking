import { Component, OnDestroy, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonButton, IonSelect, IonSelectOption } from '@ionic/angular';
import { ParkingService } from '../services/parking';
import { Centro, Espacio, Piso } from '../models/parking';

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  imports: [IonContent, IonButton, IonSelect, IonSelectOption],
})
export class MapaPage implements OnDestroy {
  centros = signal<Centro[]>([]);
  centro = signal<Centro | null>(null);
  pisos = signal<Piso[]>([]);
  piso = signal<Piso | null>(null);
  espacios = signal<Espacio[]>([]);
  seleccionado = signal<Espacio | null>(null);

  disponibles = computed(() => this.espacios().filter(e => e.estado === 'disponible').length);
  private canal: any;
  private paramAplicado: number | null = null;

  constructor(
    protected parking: ParkingService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  // Corre cada vez que se entra a la pantalla (también al volver desde Detalle)
  async ionViewWillEnter() {
    try {
      if (!this.centros().length) this.centros.set(await this.parking.getCentros());

      // Centro elegido en Inicio (?centro=ID); solo se aplica una vez
      const idParam = Number(this.route.snapshot.queryParamMap.get('centro')) || null;
      const pedido = idParam !== this.paramAplicado
        ? this.centros().find(c => c.id === idParam)
        : undefined;
      this.paramAplicado = idParam;

      const destino = pedido ?? this.centro() ?? this.centros()[0];
      if (!destino) return;

      if (destino.id !== this.centro()?.id || !this.piso()) {
        await this.elegirCentro(destino);        // centro nuevo: empieza en su primer piso
      } else {
        await this.elegirPiso(this.piso()!);     // mismo centro: conserva el piso y refresca
      }
    } catch (err) {
      console.error('Error al cargar centros:', err);
    }
  }

  ngOnDestroy() { if (this.canal) this.parking.quitarCanal(this.canal); }

  async elegirCentro(c: Centro) {
    this.centro.set(c);
    this.pisos.set(await this.parking.getPisos(c.id));
    if (this.pisos().length) await this.elegirPiso(this.pisos()[0]);
  }

  async elegirPiso(p: Piso) {
    this.piso.set(p);
    this.seleccionado.set(null);
    this.espacios.set(await this.parking.getEspacios(p.id));
    if (this.canal) this.parking.quitarCanal(this.canal);
    this.canal = this.parking.suscribirPiso(p.id, (nuevo) =>
      this.espacios.update(lista => lista.map(e => e.id === nuevo.id ? { ...e, ...nuevo } : e)));
  }

  elegir(e: Espacio) {
    if (e.estado === 'disponible') this.seleccionado.set(e);
  }

  verRuta() {
    // Si no eligió ninguno, usa el disponible más cercano a la entrada
    const e = this.seleccionado() ?? this.masCercano();
    if (e) this.router.navigate(['/detalle', e.id]);
  }

  private masCercano(): Espacio | undefined {
    const dist = (e: Espacio) => e.columna + Math.abs(this.parking.filaVisual(e) - 2);
    return this.espacios().filter(e => e.estado === 'disponible')
      .sort((a, b) => dist(a) - dist(b))[0];
  }

  alElegirCentro(ev: CustomEvent) {
    const id = Number(ev.detail.value);
    const c = this.centros().find(x => x.id === id);
    if (c && c.id !== this.centro()?.id) this.elegirCentro(c);
  }
}
