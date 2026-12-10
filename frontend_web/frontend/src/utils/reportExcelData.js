const REPORT_METADATA = {
  users: {
    title: 'Usuarios Registrados',
    subtitle: 'Listado de cuentas del sistema'
  },
  students: {
    title: 'Estudiantes Registrados',
    subtitle: 'Listado de estudiantes del sistema'
  },
  categories: {
    title: 'Categorías Deportivas',
    subtitle: 'Listado de categorías registradas'
  },
  schedules: {
    title: 'Horarios de Entrenamiento',
    subtitle: 'Programación de entrenamientos'
  },
  tournaments: {
    title: 'Torneos Registrados',
    subtitle: 'Listado de torneos del sistema'
  },
  products: {
    title: 'Productos Registrados',
    subtitle: 'Inventario de productos'
  },
  teams: {
    title: 'Equipos Registrados',
    subtitle: 'Listado de equipos del sistema'
  }
}

const HEADER_LABELS = {
  id: 'ID',
  id_user: 'ID de Usuario',
  user_id: 'ID de Usuario',
  student_id: 'ID de Estudiante',
  category_id: 'ID de Categoría',
  team_id: 'ID de Equipo',
  tournament_id: 'ID de Torneo',
  name: 'Nombre',
  lastname: 'Apellido',
  full_name: 'Nombre Completo',
  email: 'Correo Electrónico',
  phone: 'Teléfono',
  image: 'Imagen (URL)',
  document: 'Documento',
  address: 'Dirección',
  emergency_contact_name: 'Nombre del Contacto de Emergencia',
  emergency_contact_phone: 'Teléfono del Contacto de Emergencia',
  parent_id: 'ID de Acudiente',
  role: 'Rol',
  user_type: 'Tipo de Usuario',
  is_active: 'Estado de Cuenta',
  status: 'Estado',
  description: 'Descripción',
  category: 'Categoría',
  category_name: 'Categoría',
  category_year: 'Año de Categoría',
  nombre: 'Nombre',
  descripcion: 'Descripción',
  categoria: 'Categoría',
  price: 'Precio',
  precio: 'Precio',
  stock: 'Existencias',
  day: 'Día',
  day_of_week: 'Día de la Semana',
  coach_name: 'Nombre del Entrenador',
  coach_lastname: 'Apellido del Entrenador',
  created_at: 'Fecha de Creación',
  updated_at: 'Última Actualización',
  birth_date: 'Fecha de Nacimiento',
  joined_at: 'Fecha de Ingreso',
  start_date: 'Fecha de Inicio',
  end_date: 'Fecha de Finalización',
  start_time: 'Hora de Inicio',
  end_time: 'Hora de Finalización',
  student_ids: 'Estudiantes (IDs)',
  studentIds: 'Estudiantes (IDs)'
}

const PRIVATE_FIELD = /password|token|secret|authorization/i
const DATE_FIELD = /(?:_at|_date|_time|_fecha|^fecha|^date$|^hora|date$|time$)/i

const humanizeHeader = (key) => {
  if (HEADER_LABELS[key]) return HEADER_LABELS[key]

  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toLocaleUpperCase())
}

const isActive = (value) => {
  if (value === true || value === 1) return true
  if (value === false || value === 0) return false

  const normalized = String(value).trim().toLocaleLowerCase()
  if (['1', 'true', 'activo', 'active', 'si', 'sí', 'yes', 'enabled'].includes(normalized)) return true
  if (['0', 'false', 'inactivo', 'inactive', 'no', 'disabled'].includes(normalized)) return false

  return null
}

const translateAccountType = (value) => {
  const translations = {
    admin: 'Administrador',
    parent: 'Acudiente',
    seller: 'Vendedor',
    student: 'Estudiante',
    user: 'Usuario'
  }
  return translations[String(value).trim().toLocaleLowerCase()] || value
}

const sanitizeNestedValue = (value) => {
  if (Array.isArray(value)) return value.map(sanitizeNestedValue)
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !PRIVATE_FIELD.test(key))
        .map(([key, nestedValue]) => [key, sanitizeNestedValue(nestedValue)])
    )
  }
  return value
}

const stringifyNestedValue = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => {
      if (item && typeof item === 'object' && !Array.isArray(item)) {
        const fullName = [item.name, item.lastname].filter(Boolean).join(' ')
        return fullName || JSON.stringify(sanitizeNestedValue(item))
      }
      return item == null ? '' : String(item)
    }).join(', ')
  }

  return JSON.stringify(sanitizeNestedValue(value))
}

export const normalizeReportValue = (value, key) => {
  if (value === null || value === undefined || value === '') return null

  if (key === 'is_active') {
    const active = isActive(value)
    if (active !== null) return active ? 'Activo' : 'Inactivo'
  }

  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  if (value instanceof Date) return value

  if (key === 'role' || key === 'user_type') return translateAccountType(value)

  if (typeof value === 'string' &&
      /^(price|precio|cost|amount|total|subtotal)$/i.test(key) &&
      Number.isFinite(Number(value))) {
    return Number(value)
  }

  if (typeof value === 'string' && DATE_FIELD.test(key)) {
    const parsedDate = new Date(value)
    if (!Number.isNaN(parsedDate.getTime())) return parsedDate
  }

  if (Array.isArray(value) || (value && typeof value === 'object')) {
    return stringifyNestedValue(value)
  }

  return value
}

export const getReportMetadata = (reportId, reportLabel) => (
  REPORT_METADATA[reportId] || {
    title: `${reportLabel} Registrados`,
    subtitle: `Listado de ${reportLabel.toLocaleLowerCase()} del sistema`
  }
)

export const prepareReportData = (reportId, records) => {
  if (!Array.isArray(records)) {
    throw new TypeError('Los datos del reporte deben ser una lista')
  }

  const keys = Array.from(new Set(records.flatMap((record) => Object.keys(record || {}))))
    .filter((key) => !PRIVATE_FIELD.test(key))
  const combinePersonName = ['users', 'students'].includes(reportId) &&
    keys.includes('name') && keys.includes('lastname')

  if (combinePersonName) {
    const remainingKeys = keys.filter((key) => key !== 'name' && key !== 'lastname')
    const nameIndex = remainingKeys.includes('id') ? remainingKeys.indexOf('id') + 1 : 0
    remainingKeys.splice(nameIndex, 0, 'full_name')
    keys.splice(0, keys.length, ...remainingKeys)
  }

  const columns = keys.map((key) => ({
    key,
    header: humanizeHeader(key),
    isDate: DATE_FIELD.test(key),
    getValue: (record) => {
      if (key === 'full_name') {
        return [record.name, record.lastname].filter(Boolean).join(' ')
      }
      return normalizeReportValue(record[key], key)
    }
  }))

  return {
    columns,
    rows: records.map((record) => columns.map((column) => column.getValue(record)))
  }
}
