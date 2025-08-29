import React, { useState, useEffect } from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
  IonSpinner
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { home, calendar, list, person } from 'ionicons/icons';

// Páginas
import Home from './pages/Home';
import BookAppointment from './pages/BookAppointment';
import AppointmentHistory from './pages/AppointmentHistory';
import AuthPage from './components/Auth';

// Contextos
import { AuthProvider, useAuth } from './contexts/AuthContext';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS required for Ionic components to work properly */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import './theme/variables.css';

/* Calendar styles */
import './components/calendar-styles.css';

/* Ionic Dark Mode */
import '@ionic/react/css/palettes/dark.system.css';

setupIonicReact();

// Componente principal de la aplicación autenticada
const AuthenticatedApp: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    // Simular tiempo de carga para mostrar el spinner
    const timer = setTimeout(() => {
      setAuthChecked(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (!authChecked || loading) {
    return (
      <IonApp>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
          <div style={{ textAlign: 'center', color: 'white' }}>
            <IonSpinner name="circular" style={{ width: '50px', height: '50px', marginBottom: '20px' }} />
            <h2>Cargando MediCitas...</h2>
          </div>
        </div>
      </IonApp>
    );
  }

  if (!isAuthenticated) {
    return (
      <IonApp>
        <AuthPage onAuthSuccess={() => {/* La navegación se maneja automáticamente */}} />
      </IonApp>
    );
  }

  return (
    <IonApp>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Route exact path="/home">
              <Home />
            </Route>
            <Route exact path="/book-appointment">
              <BookAppointment />
            </Route>
            <Route exact path="/appointment-history">
              <AppointmentHistory />
            </Route>
            <Route exact path="/">
              <Redirect to="/home" />
            </Route>
          </IonRouterOutlet>
          
          <IonTabBar slot="bottom" className="modern-tab-bar">
            <IonTabButton tab="home" href="/home">
              <IonIcon aria-hidden="true" icon={home} />
              <IonLabel>Inicio</IonLabel>
            </IonTabButton>
            <IonTabButton tab="book" href="/book-appointment">
              <IonIcon aria-hidden="true" icon={calendar} />
              <IonLabel>Reservar</IonLabel>
            </IonTabButton>
            <IonTabButton tab="history" href="/appointment-history">
              <IonIcon aria-hidden="true" icon={list} />
              <IonLabel>Historial</IonLabel>
            </IonTabButton>
          </IonTabBar>
        </IonTabs>
      </IonReactRouter>
    </IonApp>
  );
};

// Componente principal con el proveedor de autenticación
const App: React.FC = () => (
  <AuthProvider>
    <AuthenticatedApp />
  </AuthProvider>
);

export default App;
