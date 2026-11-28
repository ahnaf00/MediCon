import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ConsultationPanel } from '../ConsultationPanel';

// "Use AI draft" copies the call transcript's draft into the summary form.

let mockSummary: Record<string, unknown> | null = null;

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));

jest.mock('../../../services/api/consultationsService', () => ({
  apiErrorMessage: (_e: unknown, fallback: string) => fallback,
  useConsultation: () => ({ isLoading: false, data: { summary: mockSummary } }),
  useSaveConsultationSummary: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useUpdateAppointmentStatus: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));

jest.mock('../../../services/api/callsService', () => ({
  useConsultationTranscript: () => ({
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
    data: {
      appointmentId: 3,
      status: 'ready',
      skipReason: null,
      error: null,
      language: 'mixed',
      draftSummary: {
        chiefComplaint: 'Fever and headache for 2 days',
        findings: 'Not discussed.',
        advice: 'Rest, drink fluids, paracetamol at night.',
        redFlags: [],
      },
      segments: [],
      transcribedAt: null,
    },
  }),
  useRetryTranscript: () => ({ mutate: jest.fn(), isPending: false }),
}));

const appointment = {
  id: 3,
  status: 'completed',
  format: 'video',
  datetime: '2026-11-28T14:55:00Z',
} as never;

describe('ConsultationPanel: Use AI draft', () => {
  afterEach(() => jest.restoreAllMocks());

  it('fills an empty form straight away', async () => {
    mockSummary = null;
    await render(<ConsultationPanel appointment={appointment} />);

    await fireEvent.press(screen.getByText('Use AI draft'));

    expect(screen.getByDisplayValue('Fever and headache for 2 days')).toBeTruthy();
    expect(screen.getByDisplayValue('Rest, drink fluids, paracetamol at night.')).toBeTruthy();
    expect(screen.queryByDisplayValue('Not discussed.')).toBeNull();
    expect(screen.getByText(/AI-generated draft from the call transcript/)).toBeTruthy();
  });

  it('says what it filled and what the call did not cover', async () => {
    mockSummary = null;
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await render(<ConsultationPanel appointment={appointment} />);

    await fireEvent.press(screen.getByText('Use AI draft'));

    expect(alert).toHaveBeenCalledWith(
      'AI draft added',
      expect.stringContaining('Filled in: Chief complaint, Advice'),
    );
    expect(alert.mock.calls[0][1]).toContain('Left blank (not covered in the call): Findings');
  });

  it('replaces a saved summary after "Replace"', async () => {
    mockSummary = {
      id: 9,
      source: 'manual',
      chiefComplaint: 'Headache',
      findings: 'Not having sleep',
      advice: null,
      redFlags: [],
      publishedAt: null,
    };
    jest.spyOn(Alert, 'alert').mockImplementation((_title, _body, buttons) => {
      buttons?.find((b) => b.text === 'Replace')?.onPress?.();
    });
    await render(<ConsultationPanel appointment={appointment} />);
    expect(screen.getByDisplayValue('Headache')).toBeTruthy();

    await fireEvent.press(screen.getByText('Use AI draft'));

    expect(Alert.alert).toHaveBeenCalled();
    expect(screen.getByDisplayValue('Fever and headache for 2 days')).toBeTruthy();
    expect(screen.queryByDisplayValue('Headache')).toBeNull();
    expect(screen.queryByDisplayValue('Not having sleep')).toBeNull();
  });
});
