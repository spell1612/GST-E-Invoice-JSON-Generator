import type { Invoice } from "../types/type";

export type ShippingDetails = NonNullable<Invoice["ShipDtls"]>;
export type ValidationErrors = Record<string, string>;

export const GSTIN_PATTERN = /^(([0-9]{2}[0-9A-Z]{13})|URP)$/;
export const STATE_CODE_PATTERN = /^(?!0+$)[0-9]{1,2}$/;
export const DATE_PATTERN = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
export const HSN_PATTERN = /^[0-9]{2,8}$/;
export const PIN_MIN = 100000;
export const PIN_MAX = 999999;

export function sanitizeStateCodeInput(rawValue: string): string {
  return rawValue.replace(/\D/g, "").slice(0, 2);
}

export function sanitizePinCodeInput(rawValue: string): number {
  const digits = rawValue.replace(/\D/g, "").slice(0, 6);
  return digits === "" ? 0 : parseInt(digits, 10);
}

function validateStringLength(
  value: unknown,
  label: string,
  minLength: number,
  maxLength: number
): string | null {
  if (typeof value !== "string") {
    return `${label} must be a text value.`;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return `${label} is required.`;
  }
  if (trimmed.length < minLength || trimmed.length > maxLength) {
    return `${label} must be between ${minLength} and ${maxLength} characters.`;
  }
  return null;
}

function validatePinCode(value: unknown, label = "Pin Code"): string | null {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    return `${label} must be a 6-digit number.`;
  }
  if (value === 0) {
    return `${label} is required.`;
  }
  if (value < PIN_MIN || value > PIN_MAX) {
    return `${label} must be a valid 6-digit number (100000-999999).`;
  }
  return null;
}

export function validateShippingDetails(
  shipDtls: ShippingDetails | null | undefined
): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!shipDtls) {
    return errors;
  }

  const lglNmError = validateStringLength(shipDtls.LglNm, "Shipping Legal Name", 3, 100);
  if (lglNmError) errors["ShipDtls.LglNm"] = lglNmError;

  const addr1Error = validateStringLength(shipDtls.Addr1, "Shipping Address", 1, 100);
  if (addr1Error) errors["ShipDtls.Addr1"] = addr1Error;

  const locError = validateStringLength(shipDtls.Loc, "Shipping Location", 3, 100);
  if (locError) errors["ShipDtls.Loc"] = locError;

  if (shipDtls.Gstin !== null && shipDtls.Gstin !== undefined) {
    if (typeof shipDtls.Gstin !== "string") {
      errors["ShipDtls.Gstin"] = "Shipping GSTIN must be a text value.";
    } else {
      const gstin = shipDtls.Gstin.trim();
      if (gstin.length > 0 && !GSTIN_PATTERN.test(gstin)) {
        errors["ShipDtls.Gstin"] =
          "Shipping GSTIN must be a 15-character GSTIN or URP.";
      }
    }
  }

  if (typeof shipDtls.Stcd !== "string") {
    errors["ShipDtls.Stcd"] = "State Code must be a numeric string.";
  } else {
    const stcd = shipDtls.Stcd.trim();
    if (stcd.length === 0) {
      errors["ShipDtls.Stcd"] = "State Code is required.";
    } else if (!STATE_CODE_PATTERN.test(stcd)) {
      errors["ShipDtls.Stcd"] = "State Code must be a 1 or 2 digit number (01-99).";
    }
  }

  const pinError = validatePinCode(shipDtls.Pin, "Shipping Pin Code");
  if (pinError) errors["ShipDtls.Pin"] = pinError;

  if (shipDtls.TrdNm !== null && shipDtls.TrdNm !== undefined && shipDtls.TrdNm !== "") {
    const trdNmError = validateStringLength(shipDtls.TrdNm, "Shipping Trade Name", 3, 100);
    if (trdNmError) errors["ShipDtls.TrdNm"] = trdNmError;
  }

  if (shipDtls.Addr2 !== null && shipDtls.Addr2 !== undefined && shipDtls.Addr2 !== "") {
    const addr2Error = validateStringLength(shipDtls.Addr2, "Shipping Address Line 2", 3, 100);
    if (addr2Error) errors["ShipDtls.Addr2"] = addr2Error;
  }

  return errors;
}

export function validateInvoice(invoice: Invoice): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!invoice.DocDtls) {
    errors["DocDtls"] = "Document details are required.";
  } else {
    const docNoError = validateStringLength(invoice.DocDtls.No, "Invoice No", 1, 16);
    if (docNoError) errors["DocDtls.No"] = docNoError;

    if (typeof invoice.DocDtls.Dt !== "string" || invoice.DocDtls.Dt.trim().length === 0) {
      errors["DocDtls.Dt"] = "Invoice Date is required.";
    } else if (!DATE_PATTERN.test(invoice.DocDtls.Dt.trim())) {
      errors["DocDtls.Dt"] = "Invoice Date must be in DD/MM/YYYY format.";
    }
  }

  if (!invoice.BuyerDtls) {
    errors["BuyerDtls"] = "Buyer details are required.";
  } else {
    const buyerNameError = validateStringLength(
      invoice.BuyerDtls.LglNm,
      "Buyer Legal Name",
      3,
      100
    );
    if (buyerNameError) errors["BuyerDtls.LglNm"] = buyerNameError;

    const buyerAddrError = validateStringLength(
      invoice.BuyerDtls.Addr1,
      "Buyer Address",
      1,
      100
    );
    if (buyerAddrError) errors["BuyerDtls.Addr1"] = buyerAddrError;

    const buyerLocError = validateStringLength(
      invoice.BuyerDtls.Loc,
      "Buyer Location",
      3,
      100
    );
    if (buyerLocError) errors["BuyerDtls.Loc"] = buyerLocError;

    const buyerPinError = validatePinCode(invoice.BuyerDtls.Pin, "Buyer Pin Code");
    if (buyerPinError) errors["BuyerDtls.Pin"] = buyerPinError;

    if (
      typeof invoice.BuyerDtls.Gstin !== "string" ||
      invoice.BuyerDtls.Gstin.trim().length === 0
    ) {
      errors["BuyerDtls.Gstin"] = "Buyer GSTIN is required.";
    } else if (!GSTIN_PATTERN.test(invoice.BuyerDtls.Gstin.trim())) {
      errors["BuyerDtls.Gstin"] =
        "Buyer GSTIN must be a 15-character GSTIN or URP.";
    }
  }

  Object.assign(errors, validateShippingDetails(invoice.ShipDtls));

  if (!invoice.ValDtls) {
    errors["ValDtls"] = "Value details are required.";
  } else {
    const nonNegativeFields: Array<[keyof Invoice["ValDtls"], string]> = [
      ["AssVal", "Total Taxable Value"],
      ["CgstVal", "Total CGST"],
      ["SgstVal", "Total SGST"],
      ["TotInvVal", "Total Invoice Value"],
    ];
    for (const [key, label] of nonNegativeFields) {
      const value = invoice.ValDtls[key];
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
        errors[`ValDtls.${key}`] = `${label} must be a valid non-negative number.`;
      }
    }
    const rndOff = invoice.ValDtls.RndOffAmt;
    if (typeof rndOff !== "number" || !Number.isFinite(rndOff)) {
      errors["ValDtls.RndOffAmt"] = "Round Off must be a valid number.";
    }
  }

  if (!Array.isArray(invoice.ItemList) || invoice.ItemList.length === 0) {
    errors["ItemList"] = "At least one invoice item is required.";
  } else {
    invoice.ItemList.forEach((item, idx) => {
      const row = idx + 1;
      if (typeof item.PrdDesc !== "string" || item.PrdDesc.trim().length === 0) {
        errors[`ItemList.${idx}.PrdDesc`] = `Item ${row} description is required.`;
      }
      if (typeof item.HsnCd !== "string" || !HSN_PATTERN.test(item.HsnCd.trim())) {
        errors[`ItemList.${idx}.HsnCd`] = `Item ${row} HSN code must be 2 to 8 digits.`;
      }
      const itemNumericFields: Array<[keyof typeof item, string]> = [
        ["GstRt", "GST rate"],
        ["UnitPrice", "Unit price"],
        ["Qty", "Quantity"],
        ["TotAmt", "Gross amount"],
        ["AssAmt", "Taxable amount"],
        ["CgstAmt", "CGST amount"],
        ["SgstAmt", "SGST amount"],
        ["TotItemVal", "Total item value"],
      ];
      for (const [key, label] of itemNumericFields) {
        const value = item[key];
        if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
          errors[`ItemList.${idx}.${key}`] = `Item ${row} ${label} must be a non-negative number.`;
        }
      }
    });
  }

  return errors;
}
