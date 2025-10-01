import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Automatically generate certificate after blood donation
 * @param {Object} donationData - Donation details
 * @returns {Promise<Object>} Certificate data and download function
 */
export const generateDonationCertificate = async (donationData) => {
  const {
    donorName,
    donorEmail,
    bloodGroup,
    donationDate,
    campName,
    location,
    donorId,
    certificateId
  } = donationData;

  const certificateData = {
    certificateNumber: certificateId || `CERT-${Date.now()}`,
    donorName: donorName || 'Valued Donor',
    donorEmail: donorEmail || '',
    bloodGroup: bloodGroup || 'N/A',
    donationDate: donationDate || new Date().toLocaleDateString(),
    campName: campName || 'Blood Donation Camp',
    location: location || 'Blood Bank',
    generatedDate: new Date().toLocaleDateString(),
    donorId: donorId || '',
    qrCode: `https://bloodconnect.com/verify/${certificateId || Date.now()}`,
    message: `This is to certify that ${donorName} has generously donated blood on ${donationDate}. Your contribution will help save lives.`
  };

  return certificateData;
};

/**
 * Create certificate HTML for PDF generation
 */
export const createCertificateHTML = (certificateData) => {
  const {
    certificateNumber,
    donorName,
    bloodGroup,
    donationDate,
    campName,
    location,
    generatedDate
  } = certificateData;

  return `
    <div style="width: 800px; padding: 40px; background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%); border: 8px solid #dc2626; border-radius: 20px; font-family: 'Georgia', serif; position: relative;">
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 30px;">
        <div style="display: inline-block; width: 80px; height: 80px; background: #dc2626; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 20px;">
          <span style="font-size: 40px; color: white;">❤️</span>
        </div>
        <h1 style="color: #dc2626; font-size: 42px; margin: 10px 0; font-weight: bold; text-transform: uppercase; letter-spacing: 2px;">Certificate of Appreciation</h1>
        <p style="color: #6b7280; font-size: 18px; margin: 5px 0;">Blood Donation</p>
        <div style="width: 100px; height: 3px; background: #dc2626; margin: 15px auto;"></div>
      </div>

      <!-- Body -->
      <div style="text-align: center; margin: 40px 0;">
        <p style="font-size: 20px; color: #374151; margin-bottom: 30px; line-height: 1.8;">
          This is to certify that
        </p>
        <h2 style="font-size: 36px; color: #dc2626; margin: 20px 0; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">${donorName}</h2>
        <p style="font-size: 18px; color: #374151; margin: 30px 0; line-height: 1.8;">
          has generously donated <strong style="color: #dc2626; font-size: 22px;">${bloodGroup}</strong> blood on<br/>
          <strong style="color: #1f2937;">${donationDate}</strong>
        </p>
        <p style="font-size: 16px; color: #6b7280; margin: 20px 0;">
          at <strong>${campName}</strong><br/>
          ${location}
        </p>
        <div style="margin: 40px auto; padding: 20px; background: #fef2f2; border-left: 4px solid #dc2626; max-width: 600px;">
          <p style="font-size: 16px; color: #374151; font-style: italic; margin: 0; line-height: 1.6;">
            "Your selfless act of kindness will help save lives and bring hope to those in need. Thank you for being a hero!"
          </p>
        </div>
      </div>

      <!-- Footer -->
      <div style="margin-top: 50px; padding-top: 30px; border-top: 2px solid #e5e7eb;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="text-align: left;">
            <p style="font-size: 14px; color: #6b7280; margin: 5px 0;">Certificate No:</p>
            <p style="font-size: 16px; color: #1f2937; font-weight: bold; margin: 5px 0;">${certificateNumber}</p>
          </div>
          <div style="text-align: center;">
            <div style="width: 150px; height: 2px; background: #1f2937; margin: 10px auto;"></div>
            <p style="font-size: 14px; color: #6b7280; margin: 5px 0;">Authorized Signature</p>
          </div>
          <div style="text-align: right;">
            <p style="font-size: 14px; color: #6b7280; margin: 5px 0;">Issue Date:</p>
            <p style="font-size: 16px; color: #1f2937; font-weight: bold; margin: 5px 0;">${generatedDate}</p>
          </div>
        </div>
      </div>

      <!-- Watermark -->
      <div style="position: absolute; bottom: 20px; right: 20px; opacity: 0.1; font-size: 100px; color: #dc2626; transform: rotate(-15deg);">❤️</div>
    </div>
  `;
};

/**
 * Download certificate as PDF
 */
export const downloadCertificatePDF = async (certificateData) => {
  try {
    // Create temporary container
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.innerHTML = createCertificateHTML(certificateData);
    document.body.appendChild(container);

    // Generate canvas
    const canvas = await html2canvas(container.firstChild, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    });

    // Create PDF
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('landscape', 'mm', 'a4');
    const imgWidth = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(`blood-donation-certificate-${certificateData.donorName.replace(/\s+/g, '-')}.pdf`);

    // Cleanup
    document.body.removeChild(container);

    return { success: true, message: 'Certificate downloaded successfully!' };
  } catch (error) {
    console.error('Error generating PDF:', error);
    return { success: false, message: 'Failed to generate certificate PDF' };
  }
};

/**
 * Auto-generate and download certificate after donation
 */
export const autoGenerateCertificate = async (donationData) => {
  try {
    // Generate certificate data
    const certificateData = await generateDonationCertificate(donationData);
    
    // Auto-download PDF
    const result = await downloadCertificatePDF(certificateData);
    
    // Store certificate in localStorage for later access
    const certificates = JSON.parse(localStorage.getItem('certificates') || '[]');
    certificates.push({
      ...certificateData,
      downloadedAt: new Date().toISOString()
    });
    localStorage.setItem('certificates', JSON.stringify(certificates));

    return {
      success: result.success,
      certificateData,
      message: result.message
    };
  } catch (error) {
    console.error('Error in auto-generate certificate:', error);
    return {
      success: false,
      message: 'Failed to generate certificate automatically'
    };
  }
};

/**
 * Get all certificates for a user
 */
export const getUserCertificates = () => {
  try {
    const certificates = JSON.parse(localStorage.getItem('certificates') || '[]');
    return certificates;
  } catch (error) {
    console.error('Error retrieving certificates:', error);
    return [];
  }
};

/**
 * Share certificate via email or social media
 */
export const shareCertificate = (certificateData, method = 'email') => {
  const { donorName, certificateNumber, donationDate } = certificateData;
  const message = `I just donated blood and received my certificate! Certificate #${certificateNumber}. Every donation saves lives! 🩸❤️`;
  
  switch (method) {
    case 'email':
      window.location.href = `mailto:?subject=Blood Donation Certificate&body=${encodeURIComponent(message)}`;
      break;
    case 'twitter':
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`, '_blank');
      break;
    case 'facebook':
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
      break;
    case 'whatsapp':
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
      break;
    default:
      navigator.clipboard.writeText(message);
      return { success: true, message: 'Certificate details copied to clipboard!' };
  }
  
  return { success: true, message: `Sharing via ${method}` };
};
