import { pickPrescriptionVisit } from '../prescriptionVisit';
import type { ApiAppointment } from '../../services/api/consultationsService';

// The server refuses a prescription for a visit that has not started (403).
const visit = (id: number, status: string, datetime: string, patientId = 3) =>
  ({ id, status, datetime, patient: { id: patientId } }) as unknown as ApiAppointment;

describe('pickPrescriptionVisit', () => {
  const done2 = visit(2, 'completed', '2026-11-28T13:30:00Z');
  const done5 = visit(5, 'completed', '2026-11-28T16:15:00Z');
  const upcoming = visit(1, 'scheduled', '2026-12-26T00:54:00Z');

  it('uses the open visit when it has started or finished', () => {
    expect(pickPrescriptionVisit(done2, [done2, done5], '3')).toBe(done2);
    const live = visit(6, 'in_progress', '2026-11-28T17:00:00Z');
    expect(pickPrescriptionVisit(live, [], '3')).toBe(live);
  });

  it('never links a visit still to come; takes the latest finished one instead', () => {
    expect(pickPrescriptionVisit(upcoming, [upcoming, done2, done5], '3')).toBe(done5);
  });

  it("ignores other patients' visits and returns null when none qualifies", () => {
    expect(
      pickPrescriptionVisit(upcoming, [visit(9, 'completed', '2026-11-28T10:00:00Z', 4)], '3'),
    ).toBeNull();
    expect(pickPrescriptionVisit(null, undefined, '3')).toBeNull();
  });
});
