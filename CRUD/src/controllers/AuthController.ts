import { ApiError } from '../services/Api';
import { AuthService, type Account } from '../services/AuthService';
import { IndexedDbCache } from '../services/IndexedDbCache';
import { UserController } from './UserController';
import { AuthView } from '../views/AuthView';

export class AuthController {
  private readonly users = new UserController(() => void this.sessionExpired());
  private readonly view = new AuthView();
  private account: Account | null = null;

  constructor() {
    this.view.bindLogin((email, password) => void this.login(email, password));
    this.view.bindRegister((email, password) => void this.register(email, password));
    this.view.bindModeChange();
    this.users.setLogoutHandler(() => void this.logout());
  }

  async start(): Promise<void> {
    this.users.setStatus('Revisando la sesión...', 'info');
    try {
      const account = await AuthService.current();
      if (account) {
        await this.activateAccount(account);
      } else {
        this.users.setStatus('Inicia sesión o crea una cuenta para usar el CRUD.', 'info');
        this.view.showAuth();
      }
    } catch (error) {
      console.error('No se pudo revisar la sesión:', error);
      this.users.setStatus('No se pudo conectar con el servidor Node.', 'error');
      this.view.showAuth('Revisa que el servidor esté encendido e intenta de nuevo.');
    }
  }

  private async login(email: string, password: string): Promise<void> {
    this.view.setBusy(true);
    try {
      const account = await AuthService.login(email, password);
      this.view.resetForms();
      await this.activateAccount(account);
    } catch (error) {
      this.showAuthError(error, 'No se pudo iniciar sesión.');
    } finally {
      this.view.setBusy(false);
    }
  }

  private async register(email: string, password: string): Promise<void> {
    this.view.setBusy(true);
    try {
      const account = await AuthService.register(email, password);
      this.view.resetForms();
      await this.activateAccount(account);
    } catch (error) {
      this.showAuthError(error, 'No se pudo crear la cuenta.');
    } finally {
      this.view.setBusy(false);
    }
  }

  private async activateAccount(account: Account): Promise<void> {
    this.account = account;
    this.view.showApp();
    this.users.setStatus(`Sesión iniciada como ${account.email}.`, 'success');
    await this.users.start(account);
  }

  private async logout(): Promise<void> {
    const account = this.account;
    if (!account) return;

    try {
      await AuthService.logout();
      this.account = null;
      this.users.stop();
      this.view.resetForms();
      this.view.showAuth('Se cerró la sesión.');
      this.users.setStatus('La sesión se cerró correctamente.', 'success');
      try {
        await IndexedDbCache.clearAccount(account.id);
      } catch (error) {
        console.error('La sesión se cerró, pero no se pudo limpiar la caché local:', error);
        this.users.setStatus('La sesión se cerró, pero no se pudo limpiar la caché local.', 'error');
      }
    } catch (error) {
      this.showAuthError(error, 'No se pudo cerrar la sesión.');
    }
  }

  private async sessionExpired(): Promise<void> {
    const account = this.account;
    this.account = null;
    this.users.stop();
    if (account) {
      try {
        await IndexedDbCache.clearAccount(account.id);
      } catch (error) {
        console.error('No se pudo limpiar la caché al terminar la sesión:', error);
      }
    }
    this.view.showAuth('Tu sesión terminó. Inicia sesión otra vez.');
    this.users.setStatus('La sesión terminó.', 'info');
  }

  private showAuthError(error: unknown, fallback: string): void {
    if (error instanceof ApiError) {
      this.view.showMessage(error.message, 'error');
      return;
    }
    console.error(fallback, error);
    const detail = error instanceof Error ? ` ${error.message}` : '';
    this.view.showMessage(`${fallback}${detail}`, 'error');
  }
}
