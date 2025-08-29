import React, { useState } from 'react';
import {
  IonContent,
  IonPage,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonToast,
  IonCard,
  IonCardContent,
  IonIcon,
  IonSpinner,
  IonHeader,
  IonToolbar,
  IonTitle
} from '@ionic/react';
import { mail, lockClosed, person, eye, eyeOff } from 'ionicons/icons';
import { AuthService } from '../firebase/auth';
import './Auth.css';

interface AuthPageProps {
  onAuthSuccess: () => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password || (!isLogin && !displayName)) {
      setToastMessage('Por favor completa todos los campos');
      setShowToast(true);
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await AuthService.signIn(email, password);
        setToastMessage('¡Inicio de sesión exitoso!');
      } else {
        await AuthService.signUp(email, password, displayName);
        setToastMessage('¡Registro exitoso!');
      }
      setShowToast(true);
      onAuthSuccess();
    } catch (error: any) {
      setToastMessage(error.message);
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setDisplayName('');
    setShowPassword(false);
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>{isLogin ? 'Iniciar Sesión' : 'Registrarse'}</IonTitle>
        </IonToolbar>
      </IonHeader>
      
      <IonContent className="auth-content">
        <div className="auth-container">
          {/* Logo animado */}
          <div className="logo-container">
            <div className="logo-animation">
              <IonIcon icon={person} className="logo-icon" />
            </div>
            <h2 className="app-title">MediCitas</h2>
          </div>

          {/* Tarjeta de autenticación */}
          <IonCard className="auth-card">
            <IonCardContent>
              <div className="auth-form">
                <h3 className="form-title">
                  {isLogin ? 'Bienvenido de nuevo' : 'Crear cuenta nueva'}
                </h3>

                {/* Campo de nombre (solo en registro) */}
                {!isLogin && (
                  <IonItem className="input-item">
                    <IonIcon icon={person} slot="start" className="input-icon" />
                    <IonLabel position="stacked">Nombre completo</IonLabel>
                    <IonInput
                      type="text"
                      value={displayName}
                      onIonInput={(e) => setDisplayName(e.detail.value!)}
                      placeholder="Ingresa tu nombre"
                      className="custom-input"
                    />
                  </IonItem>
                )}

                {/* Campo de email */}
                <IonItem className="input-item">
                  <IonIcon icon={mail} slot="start" className="input-icon" />
                  <IonLabel position="stacked">Correo electrónico</IonLabel>
                  <IonInput
                    type="email"
                    value={email}
                    onIonInput={(e) => setEmail(e.detail.value!)}
                    placeholder="ejemplo@correo.com"
                    className="custom-input"
                  />
                </IonItem>

                {/* Campo de contraseña */}
                <IonItem className="input-item">
                  <IonIcon icon={lockClosed} slot="start" className="input-icon" />
                  <IonLabel position="stacked">Contraseña</IonLabel>
                  <IonInput
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onIonInput={(e) => setPassword(e.detail.value!)}
                    placeholder="••••••••"
                    className="custom-input"
                  />
                  <IonButton
                    fill="clear"
                    slot="end"
                    onClick={() => setShowPassword(!showPassword)}
                    className="password-toggle"
                  >
                    <IonIcon icon={showPassword ? eyeOff : eye} />
                  </IonButton>
                </IonItem>

                {/* Botón principal */}
                <IonButton
                  expand="block"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="auth-button"
                  color="primary"
                >
                  {loading ? (
                    <IonSpinner name="circular" />
                  ) : (
                    isLogin ? 'Iniciar Sesión' : 'Registrarse'
                  )}
                </IonButton>

                {/* Botón para cambiar modo */}
                <div className="toggle-container">
                  <p className="toggle-text">
                    {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
                  </p>
                  <IonButton
                    fill="clear"
                    onClick={toggleMode}
                    className="toggle-button"
                  >
                    {isLogin ? 'Regístrate aquí' : 'Inicia sesión'}
                  </IonButton>
                </div>
              </div>
            </IonCardContent>
          </IonCard>
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          position="top"
          color={toastMessage.includes('exitoso') ? 'success' : 'danger'}
        />
      </IonContent>
    </IonPage>
  );
};

export default AuthPage;
