import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonButton,
  IonIcon,
  IonToast,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonAlert,
  IonFab,
  IonFabButton,
  IonBackButton,
  IonButtons
} from '@ionic/react';
import { 
  calendar, 
  time, 
  documentText, 
  create, 
  trash, 
  add,
  refresh,
  sad
} from 'ionicons/icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { AppointmentService, Appointment } from '../firebase/appointments';
import { useAuth } from '../contexts/AuthContext';
import { NotificationService } from '../services/NotificationService';
import './AppointmentHistory.css';

const AppointmentHistory: React.FC = () => {
  const { currentUser } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadAppointments();
  }, [currentUser]);

  const loadAppointments = async () => {
    if (!currentUser) {
      console.log('No hay usuario autenticado');
      setLoading(false);
      return;
    }
    
    setLoading(true);
    console.log('Cargando citas para usuario:', currentUser.uid);
    
    try {
      const userAppointments = await AppointmentService.getUserAppointments(currentUser.uid);
      console.log('Citas cargadas:', userAppointments.length);
      setAppointments(userAppointments);
      
      if (userAppointments.length === 0) {
        console.log('No se encontraron citas para este usuario');
      }
    } catch (error: any) {
      console.error('Error detallado al cargar citas:', error);
      setToastMessage('Error al cargar las citas: ' + error.message);
      setToastColor('danger');
      setShowToast(true);
      // En caso de error, mostrar array vacío en lugar de quedarse cargando
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async (event: CustomEvent) => {
    await loadAppointments();
    event.detail.complete();
  };

  const confirmDelete = (appointmentId: string) => {
    setAppointmentToDelete(appointmentId);
    setShowDeleteAlert(true);
  };

  const handleDelete = async () => {
    if (!appointmentToDelete) return;

    try {
      // Cancelar notificación antes de eliminar la cita
      await NotificationService.cancelAppointmentReminder(appointmentToDelete);
      
      await AppointmentService.deleteAppointment(appointmentToDelete);
      setAppointments(prev => prev.filter(apt => apt.id !== appointmentToDelete));
      setToastMessage('Cita eliminada correctamente');
      setToastColor('success');
      setShowToast(true);
    } catch (error: any) {
      setToastMessage('Error al eliminar la cita: ' + error.message);
      setToastColor('danger');
      setShowToast(true);
    } finally {
      setAppointmentToDelete(null);
      setShowDeleteAlert(false);
    }
  };

  const formatDate = (date: Date) => {
    return format(date, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: es });
  };

  const isUpcoming = (date: Date) => {
    return date > new Date();
  };

  const EmptyState = () => (
    <div className="empty-state">
      <div className="empty-icon">
        <IonIcon icon={calendar} />
      </div>
      <h3 className="empty-title">No tienes citas programadas</h3>
      <p className="empty-subtitle">
        ¡Agenda tu primera cita médica para comenzar a cuidar tu salud!
      </p>
      <IonButton 
        routerLink="/book-appointment" 
        color="primary"
        className="empty-button"
      >
        <IonIcon icon={add} slot="start" />
        Reservar Primera Cita
      </IonButton>
    </div>
  );

  if (loading) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar color="primary">
            <IonButtons slot="start">
              <IonBackButton defaultHref="/home" />
            </IonButtons>
            <IonTitle>Historial de Citas</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="history-content">
          <div className="loading-container">
            <IonSpinner name="circular" className="loading-spinner" />
            <p className="loading-text">Cargando tus citas...</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Historial de Citas</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={loadAppointments}>
              <IonIcon icon={refresh} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="history-content">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="history-container">
          <div className="header-section">
            <h2 className="page-title">Mis Citas Médicas</h2>
            <p className="page-subtitle">
              {appointments.length > 0 
                ? `Tienes ${appointments.length} cita${appointments.length !== 1 ? 's' : ''} registrada${appointments.length !== 1 ? 's' : ''}`
                : 'No hay citas registradas'
              }
            </p>
          </div>

          {appointments.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="appointments-list">
              {appointments.map((appointment, index) => (
                <IonCard 
                  key={appointment.id} 
                  className={`appointment-card ${isUpcoming(appointment.date) ? 'upcoming' : 'past'}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <IonCardContent>
                    <div className="appointment-header">
                      <div className="appointment-status">
                        <span className={`status-badge ${isUpcoming(appointment.date) ? 'upcoming' : 'past'}`}>
                          {isUpcoming(appointment.date) ? 'Próxima' : 'Pasada'}
                        </span>
                      </div>
                      <div className="appointment-actions">
                        <IonButton 
                          fill="clear" 
                          size="small"
                          color="primary"
                          onClick={() => {/* TODO: Implementar edición */}}
                        >
                          <IonIcon icon={create} />
                        </IonButton>
                        <IonButton 
                          fill="clear" 
                          size="small"
                          color="danger"
                          onClick={() => confirmDelete(appointment.id!)}
                        >
                          <IonIcon icon={trash} />
                        </IonButton>
                      </div>
                    </div>

                    <div className="appointment-details">
                      <div className="detail-item">
                        <IonIcon icon={calendar} className="detail-icon" />
                        <div className="detail-content">
                          <span className="detail-label">Fecha</span>
                          <span className="detail-value">{formatDate(appointment.date)}</span>
                        </div>
                      </div>

                      <div className="detail-item">
                        <IonIcon icon={time} className="detail-icon" />
                        <div className="detail-content">
                          <span className="detail-label">Hora</span>
                          <span className="detail-value">{appointment.time}</span>
                        </div>
                      </div>

                      <div className="detail-item">
                        <IonIcon icon={documentText} className="detail-icon" />
                        <div className="detail-content">
                          <span className="detail-label">Motivo</span>
                          <span className="detail-value">{appointment.reason}</span>
                        </div>
                      </div>
                    </div>
                  </IonCardContent>
                </IonCard>
              ))}
            </div>
          )}
        </div>

        {/* Botón flotante para agregar nueva cita */}
        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton routerLink="/book-appointment" color="primary">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        {/* Alert de confirmación para eliminar */}
        <IonAlert
          isOpen={showDeleteAlert}
          onDidDismiss={() => setShowDeleteAlert(false)}
          header="Confirmar eliminación"
          message="¿Estás seguro de que quieres eliminar esta cita? Esta acción no se puede deshacer."
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel',
              cssClass: 'secondary'
            },
            {
              text: 'Eliminar',
              cssClass: 'danger',
              handler: handleDelete
            }
          ]}
        />

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          position="top"
          color={toastColor}
        />
      </IonContent>
    </IonPage>
  );
};

export default AppointmentHistory;
