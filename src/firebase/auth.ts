import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  User,
  updateProfile 
} from 'firebase/auth';
import { auth } from './config';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export class AuthService {
  // Iniciar sesión
  static async signIn(email: string, password: string): Promise<AuthUser> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      return {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName
      };
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Registrarse
  static async signUp(email: string, password: string, displayName: string): Promise<AuthUser> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Actualizar el perfil con el nombre
      await updateProfile(user, { displayName });
      
      return {
        uid: user.uid,
        email: user.email,
        displayName: displayName
      };
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Cerrar sesión
  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  // Obtener usuario actual
  static getCurrentUser(): User | null {
    return auth.currentUser;
  }

  // Verificar si el usuario está autenticado
  static isAuthenticated(): boolean {
    return auth.currentUser !== null;
  }
}
