import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import LoginView from './LoginView'

jest.mock('../../hooks/useAuth', () => ({
  __esModule: true,
  default: jest.fn(),
}))
jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn(),
}))

describe('LoginView — trazabilidad CP-001 a CP-005 y CP-027', () => {
  let login
  let navigate

  beforeEach(() => {
    login = jest.fn()
    navigate = jest.fn()
    useAuth.mockReturnValue({ login })
    useNavigate.mockReturnValue(navigate)
  })

  it('CP-001: autentica con credenciales válidas y navega al dashboard', async () => {
    login.mockResolvedValue({ user: { id: 1, role: 'admin' } })
    render(<LoginView />)

    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'admin@sporting.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Sporty123')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: 'admin@sporting.test',
        password: 'Sporty123',
      })
      expect(navigate).toHaveBeenCalledWith('/dashboard')
    })
  })

  it('CP-002: muestra el rechazo de credenciales y no navega', async () => {
    login.mockRejectedValue(new Error('Contraseña o correo incorrecto'))
    render(<LoginView />)

    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'admin@sporting.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'incorrecta')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(await screen.findByText('Contraseña o correo incorrecto')).toBeVisible()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('CP-003: presenta el error de una cuenta desactivada', async () => {
    login.mockRejectedValue(
      new Error('Usuario desactivado. Contacte al administrador.')
    )
    render(<LoginView />)

    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'inactivo@sporting.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Sporty123')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(
      await screen.findByText('Usuario desactivado. Contacte al administrador.')
    ).toBeVisible()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('CP-004: presenta el mensaje de correo no registrado devuelto por la autenticación', async () => {
    login.mockRejectedValue(new Error('El email no existe en la base de datos'))
    render(<LoginView />)

    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'nuevo@sporting.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Sporty123')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(
      await screen.findByText('El email no existe en la base de datos')
    ).toBeVisible()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('CP-005: valida campos vacíos antes de invocar la autenticación', async () => {
    render(<LoginView />)
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(await screen.findByText('Por favor complete todos los campos')).toBeVisible()
    expect(login).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('CP-027: permite el login del rol user y navega al dashboard', async () => {
    login.mockResolvedValue({ user: { id: 7, role: 'user' } })
    render(<LoginView />)

    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'alumno@sporting.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Sporty123')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/dashboard'))
  })

  it('permite abrir la recuperación de contraseña', () => {
    render(<LoginView />)
    fireEvent.click(screen.getByRole('link', { name: '¿Olvidaste tu contraseña?' }))

    expect(navigate).toHaveBeenCalledWith('/forgot-password')
  })
})
