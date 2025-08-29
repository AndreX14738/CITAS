import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db } from './config';

export interface Appointment {
  id?: string;
  userId: string;
  date: Date;
  time: string;
  reason: string;
  createdAt: Date;
}

export class AppointmentService {
  private static collectionName = 'appointments';

  // Crear nueva cita (optimizada para velocidad)
  static async createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<string> {
    try {
      console.time('Firebase Save'); // Medir tiempo
      
      const docRef = await addDoc(collection(db, this.collectionName), {
        userId: appointment.userId,
        date: Timestamp.fromDate(appointment.date),
        time: appointment.time,
        reason: appointment.reason,
        createdAt: Timestamp.fromDate(new Date())
      });
      
      console.timeEnd('Firebase Save'); // Mostrar tiempo
      console.log('Cita guardada con ID:', docRef.id);
      
      return docRef.id;
    } catch (error: any) {
      console.error('Error completo en Firebase:', error);
      throw new Error('Error al crear la cita: ' + error.message);
    }
  }

  // Obtener citas del usuario
  static async getUserAppointments(userId: string): Promise<Appointment[]> {
    try {
      console.log('Iniciando consulta para usuario:', userId);
      
      const q = query(
        collection(db, this.collectionName),
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );
      
      console.log('Ejecutando consulta Firestore...');
      const querySnapshot = await getDocs(q);
      console.log('Consulta completada. Documentos encontrados:', querySnapshot.size);
      
      const appointments: Appointment[] = [];
      
      querySnapshot.forEach((doc) => {
        try {
          const data = doc.data();
          console.log('Procesando documento:', doc.id, data);
          
          appointments.push({
            id: doc.id,
            userId: data.userId,
            date: data.date.toDate(),
            time: data.time,
            reason: data.reason,
            createdAt: data.createdAt.toDate()
          });
        } catch (docError) {
          console.error('Error procesando documento:', doc.id, docError);
        }
      });
      
      console.log('Citas procesadas exitosamente:', appointments.length);
      return appointments;
    } catch (error: any) {
      console.error('Error completo en getUserAppointments:', error);
      
      // Si el error es por el índice de orderBy, intentar sin ordenar
      if (error.code === 'failed-precondition' || error.message.includes('index')) {
        console.log('Intentando consulta sin orderBy...');
        try {
          const q = query(
            collection(db, this.collectionName),
            where('userId', '==', userId)
          );
          
          const querySnapshot = await getDocs(q);
          const appointments: Appointment[] = [];
          
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            appointments.push({
              id: doc.id,
              userId: data.userId,
              date: data.date.toDate(),
              time: data.time,
              reason: data.reason,
              createdAt: data.createdAt.toDate()
            });
          });
          
          // Ordenar manualmente por fecha
          appointments.sort((a, b) => b.date.getTime() - a.date.getTime());
          
          console.log('Consulta sin orderBy exitosa:', appointments.length);
          return appointments;
        } catch (fallbackError: any) {
          console.error('Error en consulta de respaldo:', fallbackError);
          throw new Error('Error al obtener las citas: ' + fallbackError.message);
        }
      }
      
      throw new Error('Error al obtener las citas: ' + error.message);
    }
  }

  // Actualizar cita
  static async updateAppointment(id: string, updates: Partial<Appointment>): Promise<void> {
    try {
      const appointmentRef = doc(db, this.collectionName, id);
      const updateData: any = { ...updates };
      
      if (updates.date) {
        updateData.date = Timestamp.fromDate(updates.date);
      }
      
      await updateDoc(appointmentRef, updateData);
    } catch (error: any) {
      throw new Error('Error al actualizar la cita: ' + error.message);
    }
  }

  // Eliminar cita
  static async deleteAppointment(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, this.collectionName, id));
    } catch (error: any) {
      throw new Error('Error al eliminar la cita: ' + error.message);
    }
  }
}
