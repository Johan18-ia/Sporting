// frontend_web/frontend/src/controllers/ProductController.js
import ProductModel from '../models/ProductModel'
import AuthController from './AuthController'

class ProductController {
  static async getAllProducts(onSuccess, onError) {
    try {
      const result = await ProductModel.getAllProducts()
      if (result.success) {
        onSuccess(result.data)
      } else {
        onError(result.error)
      }
    } catch {
      onError('Error al cargar productos')
    }
  }

  static async createProduct(productData, onSuccess, onError) {
    try {
      if (!AuthController.hasAnyRole(['admin', 'seller'])) {
        onError('No tiene permisos para crear productos')
        return
      }

      if (!productData.nombre || !productData.precio) {
        onError('Nombre y precio son requeridos')
        return
      }

      const result = await ProductModel.createProduct(productData)
      if (result.success) {
        onSuccess(result.data)
      } else {
        onError(result.error)
      }
    } catch {
      onError('Error al crear producto')
    }
  }

  static async updateProduct(id, productData, onSuccess, onError) {
    try {
      if (!AuthController.hasAnyRole(['admin', 'seller'])) {
        onError('No tiene permisos para actualizar productos')
        return
      }

      if (!productData.nombre || productData.precio === undefined) {
        onError('Nombre y precio son requeridos')
        return
      }

      const result = await ProductModel.updateProduct(id, productData)
      if (result.success) {
        onSuccess(result.data)
      } else {
        onError(result.error)
      }
    } catch {
      onError('Error al actualizar producto')
    }
  }

  static async deleteProduct(id, onSuccess, onError) {
    try {
      if (!AuthController.hasRole('admin')) {
        onError('Solo administradores pueden eliminar productos')
        return
      }

      const result = await ProductModel.deleteProduct(id)
      if (result.success) {
        onSuccess()
      } else {
        onError(result.error)
      }
    } catch {
      onError('Error al eliminar producto')
    }
  }
}

export default ProductController