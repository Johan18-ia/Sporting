import sportingLogoUrl from '../assets/logo.png'
import { createReportWorkbook } from './buildReportWorkbook'

const EXCEL_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

const fetchLogoDataUrl = async () => {
  const response = await fetch(sportingLogoUrl)
  if (!response.ok) throw new Error('No se pudo cargar el logotipo de Sporting')

  const logoBlob = await response.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('No se pudo preparar el logotipo de Sporting'))
    reader.readAsDataURL(logoBlob)
  })
}

const createDownload = (buffer, filename) => {
  const blob = new Blob([buffer], { type: EXCEL_MIME_TYPE })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const downloadReportExcel = async (report, records, dateStamp) => {
  const workbook = await createReportWorkbook(report, records, await fetchLogoDataUrl())
  const buffer = await workbook.xlsx.writeBuffer()
  const safeLabel = report.label.replace(/[<>:"/\\|?*]/g, '-')
  createDownload(buffer, `${safeLabel}_Sporting_${dateStamp}.xlsx`)
}
