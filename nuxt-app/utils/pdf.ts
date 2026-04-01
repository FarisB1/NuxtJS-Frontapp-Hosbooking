import jsPDF from 'jspdf'
import type { CustomerDetails, InvoiceData, PaymentMethod } from '~~/types/kiosk'
import { formatCurrency, formatDateTime } from '~~/utils/mockData'

const addLine = (doc: jsPDF, label: string, value: string, x: number, y: number) => {
  doc.setFont('helvetica', 'bold')
  doc.text(label, x, y)
  doc.setFont('helvetica', 'normal')
  doc.text(value, x + 50, y)
}

export const downloadInvoicePdf = (customer: CustomerDetails, invoice: InvoiceData, summaryLabel: string) => {
  const doc = new jsPDF()

  doc.setFillColor(15, 23, 42)
  doc.rect(0, 0, 210, 34, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.text('HOS Invoice', 15, 20)
  doc.setFontSize(10)
  doc.text(summaryLabel, 15, 27)

  doc.setTextColor(17, 24, 39)
  doc.setFontSize(11)
  addLine(doc, 'Invoice No.', invoice.invoiceNumber, 15, 48)
  addLine(doc, 'Issued', formatDateTime(invoice.issueDate), 15, 56)
  addLine(doc, 'Customer', `${customer.firstName} ${customer.lastName}`, 15, 64)
  addLine(doc, 'Email', customer.email, 15, 72)
  addLine(doc, 'Phone', customer.phone, 15, 80)

  doc.setFillColor(241, 245, 249)
  doc.rect(15, 92, 180, 10, 'F')
  doc.setFont('helvetica', 'bold')
  doc.text('Item', 18, 99)
  doc.text('Qty', 130, 99)
  doc.text('Price', 150, 99)
  doc.text('Total', 176, 99)

  doc.setFont('helvetica', 'normal')
  let y = 110
  invoice.items.forEach((item) => {
    doc.text(item.name, 18, y)
    doc.text(String(item.quantity), 132, y)
    doc.text(formatCurrency(item.unitPrice), 148, y)
    doc.text(formatCurrency(item.quantity * item.unitPrice), 174, y)
    y += 10
  })

  y += 6
  addLine(doc, 'Subtotal', formatCurrency(invoice.subtotal), 120, y)
  addLine(doc, 'Tax', formatCurrency(invoice.tax), 120, y + 8)
  addLine(doc, 'Total', formatCurrency(invoice.total), 120, y + 16)

  doc.setFontSize(10)
  doc.text(invoice.note, 15, 260, { maxWidth: 180 })
  doc.save(`${invoice.invoiceNumber}-invoice.pdf`)
}

export const downloadPasscodePdf = (options: {
  customer: CustomerDetails
  invoice: InvoiceData
  passcode: string
  paymentMethod: PaymentMethod | null
}) => {
  const doc = new jsPDF()
  const { customer, invoice, passcode, paymentMethod } = options

  doc.setFillColor(20, 184, 166)
  doc.rect(0, 0, 210, 40, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.text('Credential Confirmation', 15, 24)

  doc.setTextColor(17, 24, 39)
  doc.setFontSize(12)
  addLine(doc, 'Customer', `${customer.firstName} ${customer.lastName}`, 15, 58)
  addLine(doc, 'Invoice No.', invoice.invoiceNumber, 15, 68)
  addLine(doc, 'Payment', paymentMethod ? paymentMethod.toUpperCase() : 'N/A', 15, 78)
  addLine(doc, 'Confirmed', formatDateTime(new Date().toISOString()), 15, 88)

  doc.setFillColor(240, 253, 250)
  doc.roundedRect(15, 108, 180, 58, 6, 6, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text('Passcode', 20, 124)
  doc.setFontSize(32)
  doc.text(passcode, 20, 148)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('Present this confirmation at the kiosk or to front-desk staff if needed.', 20, 158)

  doc.save(`${invoice.invoiceNumber}-passcode.pdf`)
}
