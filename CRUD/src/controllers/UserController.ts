import { ApiError } from '../services/Api';
import { AuthService, type Account } from '../services/AuthService';
import { IndexedDbCache } from '../services/IndexedDbCache';
import { UserModel } from '../models/UserModel';
import { UserView } from '../views/UserView';

export class UserController {
  private readonly view = new UserView();
  private account: Account | null = null;
  private page = 1;
  private pageSize = 10;
  private totalPages = 1;
  private search = '';
  private searchTimeout: number | undefined;
  private requestNumber = 0;

  constructor(private readonly onSessionExpired: () => void) {
    this.view.bindSubmit((name, email) => void this.handleSubmit(name, email));
    this.view.bindCancel(() => this.view.resetForm());
    this.view.bindSearch((search) => this.handleSearch(search));
    this.view.bindPageSize((pageSize) => this.handlePageSize(pageSize));
    this.view.bindPageChange((direction) => this.handlePageChange(direction));
    this.view.bindExport(() => void this.handleExport());
    this.view.bindLogout(() => void this.onLogout());
    this.view.bindTableActions(
      (id) => this.handleEdit(id),
      (id) => void this.handleDelete(id),
    );
  }

  setLogoutHandler(handler: () => void): void {
    this.onLogout = handler;
  }

  private onLogout: () => void = () => undefined;

  async start(account: Account): Promise<void> {
    this.account = account;
    this.page = 1;
    this.pageSize = 10;
    this.search = '';
    this.view.resetSearch();
    this.view.resetForm();
    this.view.setAccountEmail(account.email);
    this.view.showApp();
    await this.refresh();
  }

  stop(): void {
    this.account = null;
    this.requestNumber += 1;
    if (this.searchTimeout !== undefined) window.clearTimeout(this.searchTimeout);
    this.view.hideApp();
  }

  setStatus(text: string, type: 'success' | 'error' | 'info'): void {
    this.view.setStatus(text, type);
  }

  private handleSearch(search: string): void {
    this.search = search;
    this.page = 1;
    if (this.searchTimeout !== undefined) window.clearTimeout(this.searchTimeout);
    // Espera un poco para no mandar una consulta por cada letra que se escribe.
    this.searchTimeout = window.setTimeout(() => {
      this.searchTimeout = undefined;
      void this.refresh();
    }, 250);
  }

  private handlePageSize(pageSize: number): void {
    if (![5, 10, 20].includes(pageSize)) return;
    this.pageSize = pageSize;
    this.page = 1;
    void this.refresh();
  }

  private handlePageChange(direction: -1 | 1): void {
    const nextPage = this.page + direction;
    if (nextPage < 1 || nextPage > this.totalPages) return;
    this.page = nextPage;
    void this.refresh();
  }

  private async refresh(): Promise<void> {
    const account = this.account;
    if (!account) return;

    const requestNumber = ++this.requestNumber;
    try {
      const result = await UserModel.readPage(account.id, this.search, this.page, this.pageSize);
      // Si una búsqueda nueva ya empezó, no se muestra el resultado anterior.
      if (requestNumber !== this.requestNumber || !this.account) return;

      this.page = result.data.page;
      this.totalPages = result.data.totalPages;
      this.view.renderPage(result.data.users, result.data.total, this.page, this.totalPages);
      if (result.fromCache) {
        this.view.setStatus('Sin conexión: se muestra la última copia guardada en IndexedDB.', 'info');
      } else if (result.cacheWarning) {
        this.view.setStatus(result.cacheWarning, 'error');
      } else {
        this.view.setStatus('Conectado. Los datos se guardan en SQLite en el servidor.', 'success');
      }
    } catch (error) {
      this.handleError(error, 'No se pudo cargar la lista de usuarios.');
    }
  }

  private async handleSubmit(name: string, email: string): Promise<void> {
    if (!name || !email) {
      this.view.showMessage('Completa el nombre y el correo electrónico.', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.view.showMessage('Escribe un correo electrónico válido.', 'error');
      return;
    }

    try {
      const editingId = this.view.getEditingId();
      if (editingId === null) {
        await UserModel.create(name, email);
        this.view.showMessage('Usuario agregado correctamente.', 'success');
      } else {
        await UserModel.update(editingId, name, email);
        this.view.showMessage('Usuario actualizado correctamente.', 'success');
      }

      this.view.resetForm();
      this.page = 1;
      await this.refreshAfterChange();
    } catch (error) {
      this.handleError(error, 'No se pudo guardar el usuario.');
    }
  }

  private handleEdit(id: number): void {
    const account = this.account;
    if (!account) return;

    void UserModel.readPage(account.id, this.search, this.page, this.pageSize)
      .then(({ data }) => {
        const user = data.users.find((item) => item.id === id);
        if (user) {
          this.view.loadUserForEdit(user);
        } else {
          this.view.showMessage('No se encontró el usuario seleccionado.', 'error');
        }
      })
      .catch((error: unknown) => this.handleError(error, 'No se pudo cargar el usuario para editarlo.'));
  }

  private async handleDelete(id: number): Promise<void> {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) return;

    try {
      await UserModel.delete(id);
      this.view.showMessage('Usuario eliminado correctamente.', 'success');
      await this.refreshAfterChange();
    } catch (error) {
      this.handleError(error, 'No se pudo eliminar el usuario.');
    }
  }

  private async handleExport(): Promise<void> {
    try {
      const file = await UserModel.exportCsv(this.search);
      const downloadUrl = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'usuarios.csv';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      this.view.showMessage('Se descargó el archivo CSV de la búsqueda actual.', 'success');
    } catch (error) {
      this.handleError(error, 'No se pudo exportar el archivo CSV.');
    }
  }

  private async refreshAfterChange(): Promise<void> {
    const accountId = this.account?.id;
    if (accountId !== undefined) {
      try {
        await IndexedDbCache.clearAccount(accountId);
      } catch (error) {
        console.error('No se pudo actualizar la caché de IndexedDB:', error);
        this.view.setStatus('Los datos se guardaron, pero no se pudo actualizar la caché local.', 'error');
      }
    }
    await this.refresh();
  }

  private handleError(error: unknown, fallback: string): void {
    if (error instanceof ApiError && error.status === 401) {
      this.onSessionExpired();
      return;
    }
    console.error(fallback, error);
    const detail = error instanceof Error ? ` ${error.message}` : '';
    this.view.showMessage(`${fallback}${detail}`, 'error');
  }
}
