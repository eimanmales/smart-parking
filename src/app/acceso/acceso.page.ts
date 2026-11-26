import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonButton, ToastController } from '@ionic/angular';
import { ParkingService } from '../services/parking';

@Component({
  selector: 'app-acceso',
  templateUrl: './acceso.page.html',
  styleUrls: ['./acceso.page.scss'],
  imports: [IonContent, IonButton],
})
export class AccesoPage {
  modo = signal<'ingresar' | 'registrar'>('ingresar');
  nombre = signal('');
  email = signal('');
  password = signal('');
  confirmar = signal('');
  cargando = signal(false);
  error = signal('');

  constructor(
    private parking: ParkingService,
    private router: Router,
    private route: ActivatedRoute,
    private toastCtrl: ToastController
  ) {}

  ionViewWillEnter() {
    this.nombre.set('');
    this.email.set('');
    this.password.set('');
    this.confirmar.set('');
    this.error.set('');
    this.modo.set('ingresar');
  }

  cambiarModo(m: 'ingresar' | 'registrar') {
    this.modo.set(m);
    this.error.set('');
  }

  escribir(campo: 'nombre' | 'email' | 'password' | 'confirmar', ev: Event) {
    this[campo].set((ev.target as HTMLInputElement).value);
  }

  async enviar() {
    this.error.set('');
    const email = this.email().trim();
    const password = this.password();
    const registrando = this.modo() === 'registrar';

    if (!email || !password) { this.error.set('Completa el correo y la contraseña.'); return; }
    if (registrando) {
      if (!this.nombre().trim()) { this.error.set('Escribe tu nombre.'); return; }
      if (password.length < 6) { this.error.set('La contraseña debe tener al menos 6 caracteres.'); return; }
      if (password !== this.confirmar()) { this.error.set('Las contraseñas no coinciden.'); return; }
    }

    this.cargando.set(true);
    try {
      if (!registrando) {
        await this.parking.ingresar(email, password);
        this.entrar();
      } else {
        const conSesion = await this.parking.registrar(this.nombre().trim(), email, password);
        if (conSesion) {
          this.entrar();
        } else {
          this.cambiarModo('ingresar');
          this.aviso('Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.');
        }
      }
    } catch (err: any) {
      this.error.set(this.traducir(err?.message ?? ''));
    } finally {
      this.cargando.set(false);
    }
  }

  private entrar() {
    const volver = this.route.snapshot.queryParamMap.get('volver');
    const destino = volver && volver.startsWith('/') && !volver.startsWith('//') ? volver : '/mapa';
    this.router.navigateByUrl(destino, { replaceUrl: true });
  }

  private traducir(msg: string): string {
    const m = msg.toLowerCase();
    if (m.includes('invalid login')) return 'Correo o contraseña incorrectos.';
    if (m.includes('already registered')) return 'Este correo ya está registrado.';
    if (m.includes('email not confirmed')) return 'Debes confirmar tu correo antes de ingresar.';
    if (m.includes('password')) return 'La contraseña no cumple los requisitos (mínimo 6 caracteres).';
    if (m.includes('valid email') || m.includes('invalid email')) return 'Escribe un correo válido.';
    if (m.includes('rate limit')) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
    return 'No se pudo completar la operación. Inténtalo de nuevo.';
  }

  private async aviso(mensaje: string) {
    const t = await this.toastCtrl.create({ message: mensaje, duration: 3500, position: 'top', color: 'success' });
    await t.present();
  }
}
