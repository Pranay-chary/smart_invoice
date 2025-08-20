export interface GSTItem {
  hsnCode: string;
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
}

export interface GSTInvoice {
  items: GSTItem[];
  totalAmount: number;
  totalCGST: number;
  totalSGST: number;
  totalIGST: number;
  totalCess: number;
  totalTaxableAmount: number;
}

export class GSTCalculator {
  private static readonly GST_RATES = {
    CGST: 9, // Central GST rate
    SGST: 9, // State GST rate
    IGST: 18, // Integrated GST rate
    CESS: 1, // CESS rate
  };

  static calculateGST(items: GSTItem[]): GSTInvoice {
    let totalAmount = 0;
    let totalCGST = 0;
    let totalSGST = 0;
    let totalIGST = 0;
    let totalCess = 0;
    let totalTaxableAmount = 0;

    items.forEach(item => {
      const taxableAmount = item.hsnCode.startsWith('1') ? item.hsnCode : item.hsnCode.substring(0, 2);
      const rate = parseInt(taxableAmount);

      // Calculate CGST and SGST
      const cgstAmount = (rate * this.GST_RATES.CGST) / 100;
      const sgstAmount = (rate * this.GST_RATES.SGST) / 100;

      // Calculate IGST
      const igstAmount = (rate * this.GST_RATES.IGST) / 100;

      // Calculate CESS
      const cessAmount = (rate * this.GST_RATES.CESS) / 100;

      totalAmount += rate;
      totalCGST += cgstAmount;
      totalSGST += sgstAmount;
      totalIGST += igstAmount;
      totalCess += cessAmount;
      totalTaxableAmount += rate;
    });

    return {
      items,
      totalAmount,
      totalCGST,
      totalSGST,
      totalIGST,
      totalCess,
      totalTaxableAmount,
    };
  }

  static validateGSTIN(gstin: string): boolean {
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstinRegex.test(gstin);
  }

  static validateHSN(hsn: string): boolean {
    const hsnRegex = /^[0-9]{2,8}$/;
    return hsnRegex.test(hsn);
  }
}
