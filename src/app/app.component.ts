import { Component, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { ParkingService } from './services/parking';
import { BarraComponent } from './components/barra/barra.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styles: [`
    .layout {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .contenido {
      position: relative;
      flex: 1;
      min-height: 0;
    }
  `],
  imports: [IonApp, IonRouterOutlet, BarraComponent],
})
export class AppComponent implements OnInit {
  private router = inject(Router);

  // La barra se oculta solo en la pantalla de Acceso
  mostrarBarra = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => !e.urlAfterRedirects.startsWith('/acceso'))
    ),
    { initialValue: true }
  );

  constructor(private parking: ParkingService) {}

  ngOnInit() {
    this.parking.iniciarSesion();
  }
}
