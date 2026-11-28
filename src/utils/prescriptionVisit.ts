import type { ApiAppointment } from '../services/api/consultationsService';

/** A prescription belongs only to a visit that has started or finished (PrescriptionPolicy). */
export const isPrescribable = (a: ApiAppointment): boolean =>
  a.status === 'in_progress' || a.status === 'completed';

/** The visit a new prescription is linked to: the open visit if it has started or
 * finished, else this patient's latest one that has. Never a visit still to come. */
export const pickPrescriptionVisit = (
  appointment: ApiAppointment | null,
  appointments: ApiAppointment[] | undefined,
  patientId: string | undefined,
): ApiAppointment | null => {
  if (appointment && isPrescribable(appointment)) return appointment;
  const time = (a: ApiAppointment) => (a.datetime ? new Date(a.datetime).getTime() : 0);
  return (
    (appointments ?? [])
      .filter((a) => String(a.patient?.id) === patientId && isPrescribable(a))
      .sort((a, b) => time(b) - time(a))[0] ?? null
  );
};
