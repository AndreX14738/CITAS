import React from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonCard,
  IonCardContent,
  IonButton,
  IonIcon,
  IonGrid,
  IonRow,
  IonCol,
  IonButtons,
  IonMenuButton
} from '@ionic/react';
import { 
  calendar, 
  time, 
  list, 
  person, 
  add, 
  medical,
  notifications,
  settings
} from 'ionicons/icons';
import { useAuth } from '../contexts/AuthContext';
import { AuthService } from '../firebase/auth';
import './Home.css';

const Home: React.FC = () => {
  const { currentUser } = useAuth();

  const handleSignOut = async () => {
    try {
      await AuthService.signOut();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>MediCitas</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleSignOut}>
              <IonIcon icon={person} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="home-content">
        <div className="home-container">
          {/* Sección de bienvenida */}
          <div className="welcome-section">
            <div className="welcome-header">
              <h1 className="welcome-title">
                ¡Hola, {currentUser?.displayName || 'Usuario'}! 👋
              </h1>
              <p className="welcome-subtitle">
                Gestiona tus citas médicas de forma fácil y rápida
              </p>
            </div>
            
            <div className="stats-card">
              <IonCard className="gradient-card">
                <IonCardContent>
                  <div className="stats-content">
                    <IonIcon icon={medical} className="stats-icon" />
                    <div className="stats-text">
                      <h3>Tu Salud es Importante</h3>
                      <p>Mantén un seguimiento de tus citas médicas</p>
                    </div>
                  </div>
                </IonCardContent>
              </IonCard>
            </div>
          </div>

          {/* Acciones principales */}
          <div className="actions-section">
            <h2 className="section-title">Acciones Rápidas</h2>
            
            <IonGrid>
              <IonRow>
                <IonCol size="12" sizeMd="6">
                  <IonCard 
                    className="action-card primary-card" 
                    routerLink="/book-appointment"
                    button
                  >
                    <IonCardContent>
                      <div className="action-content">
                        <div className="action-icon-container">
                          <IonIcon icon={add} className="action-icon" />
                        </div>
                        <div className="action-text">
                          <h3>Reservar Cita</h3>
                          <p>Agenda una nueva cita médica</p>
                        </div>
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                
                <IonCol size="12" sizeMd="6">
                  <IonCard 
                    className="action-card secondary-card" 
                    routerLink="/appointment-history"
                    button
                  >
                    <IonCardContent>
                      <div className="action-content">
                        <div className="action-icon-container">
                          <IonIcon icon={list} className="action-icon" />
                        </div>
                        <div className="action-text">
                          <h3>Mis Citas</h3>
                          <p>Ver historial de citas</p>
                        </div>
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              </IonRow>
            </IonGrid>
          </div>

          {/* Información adicional */}
          <div className="info-section">
            <h2 className="section-title">Información Útil</h2>
            
            <IonGrid>
              <IonRow>
                <IonCol size="12" sizeMd="4">
                  <IonCard className="info-card">
                    <IonCardContent>
                      <div className="info-content">
                        <IonIcon icon={calendar} className="info-icon" />
                        <h4>Recordatorios</h4>
                        <p>Recibe notificaciones antes de tus citas</p>
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                
                <IonCol size="12" sizeMd="4">
                  <IonCard className="info-card">
                    <IonCardContent>
                      <div className="info-content">
                        <IonIcon icon={time} className="info-icon" />
                        <h4>Horarios</h4>
                        <p>Disponibilidad de 8:00 AM a 6:00 PM</p>
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                
                <IonCol size="12" sizeMd="4">
                  <IonCard className="info-card">
                    <IonCardContent>
                      <div className="info-content">
                        <IonIcon icon={medical} className="info-icon" />
                        <h4>Especialidades</h4>
                        <p>Consulta general y especializada</p>
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              </IonRow>
            </IonGrid>
          </div>

          {/* Botón de acción flotante */}
          <div className="floating-actions">
            <IonButton 
              routerLink="/book-appointment"
              className="fab-button"
              color="primary"
            >
              <IonIcon icon={add} slot="start" />
              Nueva Cita
            </IonButton>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
