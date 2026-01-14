import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

export const generateTicketPDF = async (booking, event, show, venue) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Generate QR Code
      const qrCodeData = await QRCode.toDataURL(booking.bookingCode, { width: 150 });

      // Header
      doc.fontSize(24)
         .fillColor('#6366f1')
         .text('Entertainment Tickets', { align: 'center' });

      doc.moveDown();
      doc.fontSize(10)
         .fillColor('#666')
         .text('Your E-Ticket', { align: 'center' });

      doc.moveDown(2);

      // Event Title
      doc.fontSize(20)
         .fillColor('#1f2937')
         .text(event.title, { align: 'center' });

      doc.moveDown(2);

      // QR Code
      const qrImage = qrCodeData.split(',')[1];
      doc.image(Buffer.from(qrImage, 'base64'), {
        fit: [150, 150],
        align: 'center',
      });

      doc.moveDown(2);

      // Booking Details
      doc.fontSize(12)
         .fillColor('#1f2937');

      const details = [
        ['Booking Code', booking.bookingCode],
        ['Date', show.showDate],
        ['Time', show.showTime],
        ['Venue', venue.name],
        ['Address', venue.address],
        ['Seats', booking.seats.map(s => s.label).join(', ')],
        ['Total Amount', `$${booking.finalAmount}`],
      ];

      details.forEach(([label, value]) => {
        doc.font('Helvetica-Bold').text(`${label}: `, { continued: true });
        doc.font('Helvetica').text(value);
        doc.moveDown(0.5);
      });

      doc.moveDown(2);

      // Terms
      doc.fontSize(8)
         .fillColor('#9ca3af')
         .text('Terms and Conditions:', { underline: true });
      doc.text('1. Please arrive at least 30 minutes before the event starts.');
      doc.text('2. This ticket is valid only for the date and time mentioned above.');
      doc.text('3. Entry is subject to venue rules and regulations.');
      doc.text('4. No refunds or exchanges unless the event is cancelled.');

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

export const generateQRCode = async (data) => {
  try {
    return await QRCode.toDataURL(data, { width: 200 });
  } catch (error) {
    console.error('QR Code generation error:', error);
    return null;
  }
};
