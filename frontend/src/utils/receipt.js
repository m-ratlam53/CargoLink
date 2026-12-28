import { jsPDF } from 'jspdf';
import { formatAmount, formatBookingRef, goodsLabel, statusLabel, vehicleLabel } from './cargoDisplay';

/** Builds and downloads the e-way bill / delivery receipt. */
export function downloadReceipt(booking) {
  const doc = new jsPDF();
  const ref = formatBookingRef(booking.id);
  const width = doc.internal.pageSize.getWidth();
  const left = 20;
  const valueX = 60;
  let y = 20;

  // Built-in PDF fonts only cover Latin-1, so other characters would print as garbage
  const clean = (v) => String(v ?? '').replace(/[^\x20-\x7E\xA0-\xFF]+/g, '').trim() || '-';

  const section = (title) => {
    y += 6;
    doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(15, 23, 42);
    doc.text(title, left, y);
    y += 8;
  };
  const row = (label, value) => {
    doc.setFontSize(10).setFont('helvetica', 'normal').setTextColor(100, 116, 139);
    doc.text(label, left, y);
    doc.setTextColor(15, 23, 42);
    const lines = doc.splitTextToSize(clean(value), width - valueX - left);
    doc.text(lines, valueX, y);
    y += lines.length * 5 + 2;
  };

  doc.setFont('helvetica', 'bold').setFontSize(22).setTextColor(145, 95, 8);
  doc.text('CargoLink', left, y);
  y += 10;
  doc.setFontSize(14).setTextColor(15, 23, 42);
  doc.text('E-way bill / delivery receipt', left, y);
  y += 5;
  doc.setDrawColor(226, 232, 240).line(left, y, width - left, y);
  y += 8;

  row('Reference', ref);
  row('Status', statusLabel(booking.status));
  row('Booked', new Date(booking.createdAt).toLocaleString('en-IN'));
  row('Delivered', new Date(booking.updatedAt).toLocaleString('en-IN'));

  section('Shipment');
  row('Goods', goodsLabel(booking.goodsType));
  row('Weight', `${booking.weightKg} kg`);
  row('Distance', `${booking.distanceKm.toFixed(2)} km`);
  row('Vehicle', vehicleLabel(booking.vehicleType));
  row('Booking type', booking.bookingType === 'SHARED' ? 'Shared' : 'Full vehicle');

  section('Route');
  row('Pickup', booking.pickupAddress);
  row('Drop-off', booking.dropAddress);

  section('Parties and payment');
  row('Customer', booking.customerName);
  row('Driver', booking.driverName);
  row('Total', `Rs. ${formatAmount(booking.price)}`);

  doc.setFontSize(8).setTextColor(148, 163, 184);
  doc.text('Electronically generated. No signature required.', width / 2, 285, { align: 'center' });
  doc.save(`EWayBill_${ref}.pdf`);
}
