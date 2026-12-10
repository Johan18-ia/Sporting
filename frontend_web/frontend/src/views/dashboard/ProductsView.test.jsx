import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductController from '../../controllers/ProductController'
import ProductsView from './ProductsView'

jest.mock('../../controllers/ProductController', () => ({
  __esModule: true,
  default: {
    getAllProducts: jest.fn(),
    createProduct: jest.fn(),
    updateProduct: jest.fn(),
    deleteProduct: jest.fn()
  }
}))

describe('ProductsView', () => {
  const product = {
    id: 7,
    nombre: 'Balón Oficial',
    descripcion: 'Balón de fútbol',
    precio: 150000,
    stock: 20,
    categoria: 'Equipamiento',
    imagen: ''
  }

  beforeEach(() => {
    ProductController.getAllProducts.mockImplementation((onSuccess) => onSuccess([product]))
    ProductController.updateProduct.mockImplementation((_id, _data, onSuccess) => onSuccess())
  })

  it('permite editar un producto existente y guardar sus cambios', async () => {
    const user = userEvent.setup()
    const { container } = render(<ProductsView />)

    await user.click(await screen.findByRole('button', { name: 'Editar' }))

    const nameInput = container.querySelector('input[name="nombre"]')
    await user.clear(nameInput)
    await user.type(nameInput, 'Balón de entrenamiento')
    await user.click(screen.getByRole('button', { name: 'Guardar Cambios' }))

    expect(ProductController.updateProduct).toHaveBeenCalledWith(
      product.id,
      expect.objectContaining({ nombre: 'Balón de entrenamiento' }),
      expect.any(Function),
      expect.any(Function)
    )
    expect(await screen.findByText('Producto actualizado exitosamente')).toBeVisible()
  })
})
