import type { User } from '../models/UserModel';

function requireElement<T extends HTMLElement>(
  id: string,
  elementType: { new (): T },
): T {
  const element = document.getElementById(id);
  if (!(element instanceof elementType)) {
    throw new Error(`No se encontró el elemento requerido "#${id}".`);
  }
  return element;
}

export class UserView {
  private readonly appSection = requireElement('appSection', HTMLElement);
  private readonly form = requireElement('userForm', HTMLFormElement);
  private readonly nameInput = requireElement('name', HTMLInputElement);
  private readonly emailInput = requireElement('email', HTMLInputElement);
  private readonly searchInput = requireElement('searchInput', HTMLInputElement);
  private readonly pageSizeSelect = requireElement('pageSize', HTMLSelectElement);
  private readonly tableBody = requireElement('userTableBody', HTMLTableSectionElement);
  private readonly message = requireElement('message', HTMLDivElement);
  private readonly submitButton = requireElement('submitButton', HTMLButtonElement);
  private readonly cancelButton = requireElement('cancelButton', HTMLButtonElement);
  private readonly formHeading = requireElement('formHeading', HTMLHeadingElement);
  private readonly userCount = requireElement('userCount', HTMLSpanElement);
  private readonly pageInfo = requireElement('pageInfo', HTMLSpanElement);
  private readonly previousButton = requireElement('previousPage', HTMLButtonElement);
  private readonly nextButton = requireElement('nextPage', HTMLButtonElement);
  private readonly exportButton = requireElement('exportButton', HTMLButtonElement);
  private readonly accountEmail = requireElement('accountEmail', HTMLSpanElement);
  private readonly appStatus = requireElement('appStatus', HTMLParagraphElement);
  private readonly logoutButton = requireElement('logoutButton', HTMLButtonElement);
  private editingId: number | null = null;
  private messageTimeout: number | undefined;

  getFormData(): { name: string; email: string } {
    return {
      name: this.nameInput.value.trim(),
      email: this.emailInput.value.trim(),
    };
  }

  getSearch(): string {
    return this.searchInput.value.trim();
  }

  showApp(): void {
    this.appSection.hidden = false;
  }

  hideApp(): void {
    this.appSection.hidden = true;
    this.resetForm();
  }

  setAccountEmail(email: string): void {
    this.accountEmail.textContent = email;
  }

  setStatus(text: string, type: 'success' | 'error' | 'info'): void {
    this.appStatus.textContent = text;
    this.appStatus.className = `app-status app-status-${type}`;
  }

  renderPage(users: User[], total: number, page: number, totalPages: number): void {
    this.tableBody.replaceChildren();
    this.userCount.textContent = `${total} ${total === 1 ? 'usuario' : 'usuarios'}`;
    this.pageInfo.textContent = `Página ${page} de ${totalPages}`;
    this.previousButton.disabled = page <= 1;
    this.nextButton.disabled = page >= totalPages;

    if (users.length === 0) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 4;
      cell.className = 'empty';
      cell.textContent = this.getSearch()
        ? 'No se encontraron usuarios con esa búsqueda.'
        : 'Aún no hay usuarios registrados.';
      row.append(cell);
      this.tableBody.append(row);
      return;
    }

    for (const user of users) {
      const row = document.createElement('tr');
      row.append(
        this.createCell(String(user.id)),
        this.createCell(user.name),
        this.createCell(user.email),
      );

      const actions = document.createElement('td');
      actions.className = 'actions';
      actions.append(
        this.createActionButton('Editar', 'edit', user.id, 'button-edit'),
        this.createActionButton('Eliminar', 'delete', user.id, 'button-delete'),
      );
      row.append(actions);
      this.tableBody.append(row);
    }
  }

  private createCell(text: string): HTMLTableCellElement {
    const cell = document.createElement('td');
    cell.textContent = text;
    return cell;
  }

  private createActionButton(
    label: string,
    action: 'edit' | 'delete',
    id: number,
    className: string,
  ): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `button ${className}`;
    button.dataset.action = action;
    button.dataset.id = String(id);
    button.textContent = label;
    button.setAttribute('aria-label', `${label} usuario ${id}`);
    return button;
  }

  showMessage(text: string, type: 'success' | 'error'): void {
    if (this.messageTimeout !== undefined) window.clearTimeout(this.messageTimeout);
    this.message.textContent = text;
    this.message.className = `message ${type}`;
    this.messageTimeout = window.setTimeout(() => {
      this.message.textContent = '';
      this.message.className = 'message';
      this.messageTimeout = undefined;
    }, 4000);
  }

  loadUserForEdit(user: User): void {
    this.nameInput.value = user.name;
    this.emailInput.value = user.email;
    this.editingId = user.id;
    this.formHeading.textContent = 'Editar usuario';
    this.submitButton.textContent = 'Guardar cambios';
    this.cancelButton.hidden = false;
    this.nameInput.focus();
  }

  resetForm(): void {
    this.form.reset();
    this.editingId = null;
    this.formHeading.textContent = 'Agregar usuario';
    this.submitButton.textContent = 'Agregar usuario';
    this.cancelButton.hidden = true;
  }

  resetSearch(): void {
    this.searchInput.value = '';
    this.pageSizeSelect.value = '10';
  }

  bindSubmit(handler: (name: string, email: string) => void): void {
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      const { name, email } = this.getFormData();
      handler(name, email);
    });
  }

  bindCancel(handler: () => void): void {
    this.cancelButton.addEventListener('click', handler);
  }

  bindSearch(handler: (search: string) => void): void {
    this.searchInput.addEventListener('input', () => handler(this.searchInput.value.trim()));
  }

  bindPageSize(handler: (pageSize: number) => void): void {
    this.pageSizeSelect.addEventListener('change', () => handler(Number(this.pageSizeSelect.value)));
  }

  bindPageChange(handler: (direction: -1 | 1) => void): void {
    this.previousButton.addEventListener('click', () => handler(-1));
    this.nextButton.addEventListener('click', () => handler(1));
  }

  bindExport(handler: () => void): void {
    this.exportButton.addEventListener('click', handler);
  }

  bindLogout(handler: () => void): void {
    this.logoutButton.addEventListener('click', handler);
  }

  bindTableActions(onEdit: (id: number) => void, onDelete: (id: number) => void): void {
    this.tableBody.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>('button[data-action][data-id]');
      if (!button || !this.tableBody.contains(button)) return;

      const id = Number(button.dataset.id);
      if (!Number.isSafeInteger(id) || id < 1) return;

      if (button.dataset.action === 'edit') onEdit(id);
      if (button.dataset.action === 'delete') onDelete(id);
    });
  }

  getEditingId(): number | null {
    return this.editingId;
  }
}
