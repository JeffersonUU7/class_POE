import './styles/styles.css';
import { AuthController } from './controllers/AuthController';

// El controlador de autenticación revisa la sesión y después habilita el CRUD.
void new AuthController().start();
