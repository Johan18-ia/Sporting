import { getReportMetadata, prepareReportData } from './reportExcelData.js'

const HEADER_ROW = 4

const columnName = (columnNumber) => {
  let number = columnNumber
  let name = ''
  while (number > 0) {
    const remainder = (number - 1) % 26
    name = String.fromCharCode(65 + remainder) + name
    number = Math.floor((number - 1) / 26)
  }
  return name
}

const getColumnWidth = (column, rows) => {
  const longestCell = rows.reduce((longest, row) => {
    const value = row[column.index]
    const length = value instanceof Date
      ? 19
      : String(value ?? '').length
    return Math.max(longest, length)
  }, column.header.length)

  return Math.min(Math.max(longestCell + 2, 12), 44)
}

const styleBanner = (worksheet, columnCount, metadata, logoDataUrl, workbook) => {
  worksheet.mergeCells(1, 1, 2, 2)
  worksheet.mergeCells(1, 3, 1, columnCount)
  worksheet.mergeCells(2, 3, 2, columnCount)

  for (let rowNumber = 1; rowNumber <= 2; rowNumber += 1) {
    for (let columnNumber = 1; columnNumber <= columnCount; columnNumber += 1) {
      worksheet.getCell(rowNumber, columnNumber).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4A0E0E' }
      }
    }
  }

  worksheet.getRow(1).height = 30
  worksheet.getRow(2).height = 30
  worksheet.getRow(3).height = 8
  worksheet.getCell('C1').value = metadata.title
  worksheet.getCell('C1').font = {
    name: 'Aptos Display',
    size: 20,
    bold: true,
    color: { argb: 'FFFFFFFF' }
  }
  worksheet.getCell('C1').alignment = { vertical: 'middle' }
  worksheet.getCell('C2').value = metadata.subtitle
  worksheet.getCell('C2').font = {
    name: 'Aptos',
    size: 11,
    color: { argb: 'FFFFE3E3' }
  }
  worksheet.getCell('C2').alignment = { vertical: 'middle' }

  const logoId = workbook.addImage({ base64: logoDataUrl, extension: 'png' })
  worksheet.addImage(logoId, {
    tl: { col: 0.12, row: 0.16 },
    ext: { width: 150, height: 51 }
  })
}

const styleHeaderRow = (worksheet, columnCount) => {
  const header = worksheet.getRow(HEADER_ROW)
  header.height = 28
  header.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF8B0000' }
    }
    cell.font = {
      name: 'Aptos',
      size: 10,
      bold: true,
      color: { argb: 'FFFFFFFF' }
    }
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFFFFFFF' } },
      bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } }
    }
  })

  worksheet.autoFilter = {
    from: `A${HEADER_ROW}`,
    to: `${columnName(columnCount)}${HEADER_ROW}`
  }
}

const styleDataRows = (worksheet, columns) => {
  for (let rowNumber = HEADER_ROW + 1; rowNumber <= worksheet.rowCount; rowNumber += 1) {
    const row = worksheet.getRow(rowNumber)
    row.height = 23

    row.eachCell((cell, columnNumber) => {
      const column = columns[columnNumber - 1]
      cell.font = { name: 'Aptos', size: 10, color: { argb: 'FF202124' } }
      cell.alignment = { vertical: 'middle', wrapText: false }
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: rowNumber % 2 === 0 ? 'FFF2F4F7' : 'FFFFFFFF' }
      }
      cell.border = {
        bottom: { style: 'hair', color: { argb: 'FFD9DEE7' } }
      }

      if (column?.isDate && cell.value instanceof Date) {
        cell.numFmt = /(?:_at|_time)$/i.test(column.key)
          ? 'dd/mm/yyyy hh:mm'
          : 'dd/mm/yyyy'
      }

      if (/^(price|precio|cost|amount|total|subtotal)$/i.test(column?.key) &&
          typeof cell.value === 'number') {
        cell.numFmt = '"$"#,##0.00'
      }

      if (column?.key === 'is_active') {
        const active = cell.value === 'Activo'
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: active ? 'FFE2F0E7' : 'FFFCE8E6' }
        }
        cell.font = {
          name: 'Aptos',
          size: 10,
          bold: true,
          color: { argb: active ? 'FF188038' : 'FFB3261E' }
        }
        cell.alignment = { vertical: 'middle', horizontal: 'center' }
      }
    })
  }
}

export const createReportWorkbook = async (report, records, logoDataUrl) => {
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('No hay registros para exportar')
  }

  const excelModule = await import('exceljs')
  const ExcelJS = excelModule.default || excelModule
  const prepared = prepareReportData(report.id, records)
  if (prepared.columns.length === 0) throw new Error('El reporte no contiene columnas exportables')

  const metadata = getReportMetadata(report.id, report.label)
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Sporting'
  workbook.subject = metadata.title
  workbook.created = new Date()

  const worksheet = workbook.addWorksheet('Reporte', {
    views: [{ state: 'frozen', ySplit: HEADER_ROW }]
  })
  worksheet.properties.defaultRowHeight = 23
  worksheet.columns = prepared.columns.map((column, index) => ({
    key: column.key,
    width: getColumnWidth({ ...column, index }, prepared.rows)
  }))

  styleBanner(worksheet, prepared.columns.length, metadata, logoDataUrl, workbook)
  worksheet.getRow(HEADER_ROW).values = prepared.columns.map((column) => column.header)
  prepared.rows.forEach((values) => worksheet.addRow(values))
  styleHeaderRow(worksheet, prepared.columns.length)
  styleDataRows(worksheet, prepared.columns)
  worksheet.pageSetup = {
    orientation: 'landscape',
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    paperSize: 9
  }

  return workbook
}
