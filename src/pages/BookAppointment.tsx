import React, { useState } from 'react';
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
  IonInput,
  IonButton,
  IonDatetime,
  IonModal,
  IonIcon,
  IonToast,
  IonTextarea,
  IonSpinner,
  IonBackButton,
  IonButtons
} from '@ionic/react';
import { calendar, time, documentText, checkmark, close } from 'ionicons/icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { AppointmentService } from '../firebase/appointments';
import { useAuth } from '../contexts/AuthContext';
import { NotificationService } from '../services/NotificationService';
import './BookAppointment.css';
import '../components/calendar-styles.css';

const BookAppointment: React.FC = () => {
  const { currentUser } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [showDateModal, setShowDateModal] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  // Horarios disponibles
  const availableTimes = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
  ];

  const handleDateChange = (event: CustomEvent) => {
    setSelectedDate(event.detail.value);
    setShowDateModal(false);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setShowTimeModal(false);
  };

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return 'Seleccionar fecha';
    const date = new Date(dateString);
    return format(date, "EEEE, dd 'de' MMMM", { locale: es });
  };

  const handleSaveAppointment = async () => {
    if (!selectedDate || !selectedTime || !reason.trim()) {
      setToastMessage('Por favor completa todos los campos');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    if (!currentUser) {
      setToastMessage('Error: Usuario no autenticado');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    // Guardar valores temporalmente antes de limpiar
    const tempDate = selectedDate;
    const tempTime = selectedTime;
    const tempReason = reason.trim();

    setLoading(true);
    
    try {
      // Mostrar mensaje optimista inmediatamente
      setToastMessage('⏳ Guardando cita...');
      setToastColor('success');
      setShowToast(true);

      // Guardar en Firebase (proceso principal)
      const appointmentDate = new Date(tempDate);
      const appointmentId = await AppointmentService.createAppointment({
        userId: currentUser.uid,
        date: appointmentDate,
        time: tempTime,
        reason: tempReason
      });

      // RESETEAR ESTADO INMEDIATAMENTE después del guardado exitoso
      setLoading(false);
      setSelectedDate('');
      setSelectedTime('');
      setReason('');

      // Mostrar éxito inmediato
      setToastMessage('✅ ¡Cita guardada exitosamente!');
      setToastColor('success');
      setShowToast(true);

      // Procesar notificaciones en background SIN bloquear la UI
      const displayDate = formatDisplayDate(tempDate);
      setTimeout(() => {
        NotificationService.scheduleAppointmentReminder({
          id: appointmentId,
          userId: currentUser.uid,
          date: appointmentDate,
          time: tempTime,
          reason: tempReason,
          createdAt: new Date()
        }).catch(error => {
          console.warn('Error al programar notificación:', error);
        });

        NotificationService.showImmediateNotification(
          '🔔 Recordatorio programado',
          `Recibirás una notificación 15 min antes de tu cita del ${displayDate}`
        ).catch(error => {
          console.warn('Error al mostrar notificación:', error);
        });
      }, 100); // Ejecutar después de 100ms sin bloquear

      
    } catch (error: any) {
      // ASEGURAR que loading se resetee en caso de error
      setLoading(false);
      setToastMessage('❌ Error al guardar: ' + error.message);
      setToastColor('danger');
      setShowToast(true);
      console.error('Error detallado:', error);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Reservar Cita</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="book-content">
        <div className="book-container">
          <div className="header-section">
            <h2 className="page-title">Nueva Cita Médica</h2>
            <p className="page-subtitle">Complete los datos para su reserva</p>
          </div>

          <IonCard className="form-card">
            <IonCardContent>
              {/* Selector de fecha */}
              <div className="form-section">
                <h3 className="section-title">
                  <IonIcon icon={calendar} className="section-icon" />
                  Fecha de la cita
                </h3>
                <IonItem 
                  button 
                  onClick={() => setShowDateModal(true)}
                  className="select-item"
                >
                  <IonLabel className="select-label">
                    <span className={selectedDate ? 'selected-text' : 'placeholder-text'}>
                      {formatDisplayDate(selectedDate)}
                    </span>
                  </IonLabel>
                  <IonIcon icon={calendar} slot="end" className="select-icon" />
                </IonItem>
              </div>

              {/* Selector de hora */}
              <div className="form-section">
                <h3 className="section-title">
                  <IonIcon icon={time} className="section-icon" />
                  Hora de la cita
                </h3>
                <IonItem 
                  button 
                  onClick={() => setShowTimeModal(true)}
                  className="select-item"
                >
                  <IonLabel className="select-label">
                    <span className={selectedTime ? 'selected-text' : 'placeholder-text'}>
                      {selectedTime || 'Seleccionar hora'}
                    </span>
                  </IonLabel>
                  <IonIcon icon={time} slot="end" className="select-icon" />
                </IonItem>
              </div>

              {/* Campo de motivo */}
              <div className="form-section">
                <h3 className="section-title">
                  <IonIcon icon={documentText} className="section-icon" />
                  Motivo de la consulta
                </h3>
                <IonItem className="textarea-item">
                  <IonTextarea
                    placeholder="Describe el motivo de tu consulta..."
                    value={reason}
                    onIonInput={(e) => setReason(e.detail.value!)}
                    rows={4}
                    className="custom-textarea"
                  />
                </IonItem>
              </div>

              {/* Botón guardar */}
              <IonButton
                expand="block"
                onClick={handleSaveAppointment}
                disabled={loading || !selectedDate || !selectedTime || !reason.trim()}
                className="save-button"
                color="success"
              >
                {loading ? (
                  <>
                    <IonSpinner name="circular" className="button-spinner" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <IonIcon icon={checkmark} slot="start" />
                    Guardar Cita
                  </>
                )}
              </IonButton>
            </IonCardContent>
          </IonCard>
        </div>

        {/* Modal de fecha */}
        <IonModal isOpen={showDateModal} onDidDismiss={() => setShowDateModal(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Seleccionar Fecha</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowDateModal(false)}>
                  <IonIcon icon={close} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            <IonDatetime
              value={selectedDate}
              onIonChange={handleDateChange}
              presentation="date"
              min={new Date().toISOString()}
              max={new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()}
              className="custom-datetime"
            />
          </IonContent>
        </IonModal>

        {/* Modal de hora */}
        <IonModal isOpen={showTimeModal} onDidDismiss={() => setShowTimeModal(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Seleccionar Hora</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowTimeModal(false)}>
                  <IonIcon icon={close} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            <div className="time-grid">
              {availableTimes.map((time) => (
                <IonButton
                  key={time}
                  fill={selectedTime === time ? 'solid' : 'outline'}
                  color="primary"
                  onClick={() => handleTimeSelect(time)}
                  className="time-button"
                >
                  <strong>{time}</strong>
                </IonButton>
              ))}
            </div>
          </IonContent>
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={4000}
          position="top"
          color={toastColor}
        />
      </IonContent>
    </IonPage>
  );
};

export default BookAppointment;
