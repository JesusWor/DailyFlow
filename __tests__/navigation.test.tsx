import { router } from 'expo-router';
import { act, configure, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import type { ReactNode } from 'react';
import { useStore } from '@/store';

jest.mock('@/services/notifications', () => ({
  syncReminders: jest.fn(),
  requestPermission: jest.fn(async () => true),
}));
// expo-router/testing-library instala una versión incompleta de Reanimated.
jest.mock('@/components/ProgressRing', () => ({
  ProgressRing: ({ children }: { children: ReactNode }) => children,
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'uuid-1' }));

// Los equipos de GitHub tardan mucho más en cargar las pantallas por primera vez.
jest.setTimeout(180_000);
configure({ asyncUtilTimeout: 30_000 });

test('crear el perfil, agregar una actividad, completarla y recorrer la app', async () => {
  await renderRouter('./app', { initialUrl: '/' });

  const start = await screen.findByText('Comenzar');
  await fireEvent.changeText(screen.getByLabelText('¿Cómo te llamas?'), 'Ana');
  await fireEvent.press(start);
  expect((await screen.findAllByText('Hoy no tienes actividades')).length).toBeGreaterThan(0);

  await act(async () => router.push('/activity/form'));
  await fireEvent.press(await screen.findByText('Guardar'));
  expect(await screen.findByText('Escribe un nombre.')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Estudiar');
  await fireEvent.press(screen.getByText('Guardar'));
  await act(async () => undefined);
  expect(useStore.getState().activities.map((a) => a.title)).toEqual(['Estudiar']);

  await fireEvent.press(await screen.findByLabelText('Completar: Estudiar'));
  expect(await screen.findByText('¡Completaste todo por hoy!')).toBeTruthy();
  expect(screen.getByText('100%')).toBeTruthy();

  for (const [href, title] of [
    ['/activities', 'Mi rutina'],
    ['/calendar', 'Calendario'],
    ['/statistics', 'Mi progreso'],
    ['/profile', 'Tus datos'],
  ] as const) {
    await act(async () => router.navigate(href));
    expect((await screen.findAllByText(title)).length).toBeGreaterThan(0);
  }

  await fireEvent.press(screen.getByText('English'));
  expect(await screen.findByText('Your data')).toBeTruthy();

  await act(async () => router.push('/activity/uuid-1'));
  expect(await screen.findByText(/Completion: 100%/)).toBeTruthy();
});
