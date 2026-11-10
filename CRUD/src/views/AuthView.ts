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

export class AuthView {
  private readonly authSection = requireElement('authSection', HTMLElement);
  private readonly loginForm = requireElement('loginForm', HTMLFormElement);
  private readonly registerForm = requireElement('registerForm', HTMLFormElement);
  private readonly authMessage = requireElement('authMessage', HTMLDivElement);
  private readonly loginEmail = requireElement('loginEmail', HTMLInputElement);
  private readonly loginPassword = requireElement('loginPassword', HTMLInputElement);
  private readonly registerEmail = requireElement('registerEmail', HTMLInputElement);
  private readonly registerPassword = requireElement('registerPassword', HTMLInputElement);
  private readonly loginButton = requireElement('loginButton', HTMLButtonElement);
  private readonly registerButton = requireElement('registerButton', HTMLButtonElement);
  private readonly showLoginButton = requireElement('showLogin', HTMLButtonElement);
  private readonly showRegisterButton = requireElement('showRegister', HTMLButtonElement);
  private messageTimeout: number | undefined;

  showAuth(message?: string): void {
    this.authSection.hidden = false;
    requireElement('appSection', HTMLElement).hidden = true;
    this.showLogin();
    if (message) this.showMessage(message, 'info');
  }

  showApp(): void {
    this.authSection.hidden = true;
    requireElement('appSection', HTMLElement).hidden = false;
  }

  showLogin(): void {
    this.loginForm.hidden = false;
    this.registerForm.hidden = true;
    this.showLoginButton.setAttribute('aria-pressed', 'true');
    this.showRegisterButton.setAttribute('aria-pressed', 'false');
    this.clearMessage();
  }

  showRegister(): void {
    this.loginForm.hidden = true;
    this.registerForm.hidden = false;
    this.showLoginButton.setAttribute('aria-pressed', 'false');
    this.showRegisterButton.setAttribute('aria-pressed', 'true');
    this.clearMessage();
  }

  getLoginData(): { email: string; password: string } {
    return {
      email: this.loginEmail.value.trim(),
      password: this.loginPassword.value,
    };
  }

  getRegisterData(): { email: string; password: string } {
    return {
      email: this.registerEmail.value.trim(),
      password: this.registerPassword.value,
    };
  }

  resetForms(): void {
    this.loginForm.reset();
    this.registerForm.reset();
  }

  setBusy(busy: boolean): void {
    this.loginButton.disabled = busy;
    this.registerButton.disabled = busy;
    this.showLoginButton.disabled = busy;
    this.showRegisterButton.disabled = busy;
  }

  showMessage(text: string, type: 'success' | 'error' | 'info'): void {
    this.clearMessage();
    this.authMessage.textContent = text;
    this.authMessage.className = `message ${type}`;
    this.messageTimeout = window.setTimeout(() => this.clearMessage(), 5000);
  }

  private clearMessage(): void {
    if (this.messageTimeout !== undefined) window.clearTimeout(this.messageTimeout);
    this.authMessage.textContent = '';
    this.authMessage.className = 'message';
    this.messageTimeout = undefined;
  }

  bindLogin(handler: (email: string, password: string) => void): void {
    this.loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const { email, password } = this.getLoginData();
      handler(email, password);
    });
  }

  bindRegister(handler: (email: string, password: string) => void): void {
    this.registerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const { email, password } = this.getRegisterData();
      handler(email, password);
    });
  }

  bindModeChange(): void {
    this.showLoginButton.addEventListener('click', () => this.showLogin());
    this.showRegisterButton.addEventListener('click', () => this.showRegister());
  }
}
