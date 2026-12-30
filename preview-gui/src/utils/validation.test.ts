import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Invoice } from "../types/type";
import {
  sanitizePinCodeInput,
  sanitizeStateCodeInput,
  validateInvoice,
  validateShippingDetails,
  type ShippingDetails,
} from "./validation.ts";

function makeValidShipping(): ShippingDetails {
  return {
    Gstin: "29AWGPV7107B1Z1",
    LglNm: "CBE Company Pvt Ltd",
    TrdNm: null,
    Addr1: "7th Block, Kuvempu Layout",
    Addr2: null,
    Loc: "Bangalore",
    Pin: 562160,
    Stcd: "29",
  };
}

function makeValidInvoice(shipDtls: ShippingDetails | null = null): Invoice {
  return {
    DocDtls: {
      No: "INV-001",
      Dt: "15/08/2024",
    },
    BuyerDtls: {
      Gstin: "32AABCU9603R1ZM",
      LglNm: "Acme Steel Buyers",
      Addr1: "12 MG Road",
      Loc: "Kochi",
      Ph: "9876543210",
      Pin: 682016,
    },
    ShipDtls: shipDtls,
    ValDtls: {
      AssVal: 1000,
      CgstVal: 90,
      SgstVal: 90,
      RndOffAmt: 0,
      TotInvVal: 1180,
    },
    ItemList: [
      {
        SlNo: "1",
        PrdDesc: "G.P. SHEET",
        HsnCd: "7210",
        Qty: 10,
        UnitPrice: 100,
        TotAmt: 1000,
        AssAmt: 1000,
        GstRt: 18,
        CgstAmt: 90,
        SgstAmt: 90,
        TotItemVal: 1180,
      },
    ],
  };
}

describe("input sanitizers", () => {
  it("strips non-digit characters and limits state code to 2 digits", () => {
    assert.equal(sanitizeStateCodeInput("abc"), "");
    assert.equal(sanitizeStateCodeInput("32a"), "32");
    assert.equal(sanitizeStateCodeInput("a0b7c"), "07");
    assert.equal(sanitizeStateCodeInput("295"), "29");
  });

  it("strips non-digit characters and parses up to 6-digit pin code", () => {
    assert.equal(sanitizePinCodeInput(""), 0);
    assert.equal(sanitizePinCodeInput("abc"), 0);
    assert.equal(sanitizePinCodeInput("56a21b60"), 562160);
    assert.equal(sanitizePinCodeInput("5621609"), 562160);
  });
});

describe("validateShippingDetails", () => {
  it("returns no errors when shipping details are omitted", () => {
    assert.deepEqual(validateShippingDetails(null), {});
    assert.deepEqual(validateShippingDetails(undefined), {});
  });

  it("accepts valid shipping details with GSTIN, URP, or empty GSTIN", () => {
    assert.deepEqual(validateShippingDetails(makeValidShipping()), {});
    assert.deepEqual(
      validateShippingDetails({ ...makeValidShipping(), Gstin: "URP" }),
      {}
    );
    assert.deepEqual(
      validateShippingDetails({ ...makeValidShipping(), Gstin: "" }),
      {}
    );
    assert.deepEqual(
      validateShippingDetails({ ...makeValidShipping(), Gstin: null }),
      {}
    );
  });

  it("rejects empty or whitespace-only required shipping fields", () => {
    const errors = validateShippingDetails({
      Gstin: "",
      LglNm: "   ",
      TrdNm: null,
      Addr1: "",
      Addr2: null,
      Loc: " ",
      Pin: 0,
      Stcd: "",
    });

    assert.ok(errors["ShipDtls.LglNm"]);
    assert.ok(errors["ShipDtls.Addr1"]);
    assert.ok(errors["ShipDtls.Loc"]);
    assert.ok(errors["ShipDtls.Pin"]);
    assert.ok(errors["ShipDtls.Stcd"]);
    assert.equal(errors["ShipDtls.Gstin"], undefined);
  });

  it("rejects non-numeric and invalid state codes", () => {
    for (const badStcd of ["ab", "3a", "0", "00", "123"]) {
      const errors = validateShippingDetails({
        ...makeValidShipping(),
        Stcd: badStcd,
      });
      assert.ok(errors["ShipDtls.Stcd"], `Expected error for Stcd="${badStcd}"`);
    }

    const nonStringErrors = validateShippingDetails({
      ...makeValidShipping(),
      Stcd: 32 as unknown as string,
    });
    assert.ok(nonStringErrors["ShipDtls.Stcd"]);

    for (const goodStcd of ["07", "32", "96"]) {
      const errors = validateShippingDetails({
        ...makeValidShipping(),
        Stcd: goodStcd,
      });
      assert.equal(errors["ShipDtls.Stcd"], undefined);
    }
  });

  it("rejects invalid pin codes and accepts 6-digit pin codes", () => {
    for (const badPin of [0, Number.NaN, 12345, 1234567, 562160.5]) {
      const errors = validateShippingDetails({
        ...makeValidShipping(),
        Pin: badPin,
      });
      assert.ok(errors["ShipDtls.Pin"], `Expected error for Pin=${badPin}`);
    }

    const stringPinErrors = validateShippingDetails({
      ...makeValidShipping(),
      Pin: "562160" as unknown as number,
    });
    assert.ok(stringPinErrors["ShipDtls.Pin"]);

    assert.deepEqual(
      validateShippingDetails({ ...makeValidShipping(), Pin: 100000 }),
      {}
    );
  });

  it("rejects malformed shipping GSTIN and short names/locations", () => {
    const errors = validateShippingDetails({
      ...makeValidShipping(),
      Gstin: "BADGSTIN",
      LglNm: "AB",
      Loc: "XY",
    });

    assert.ok(errors["ShipDtls.Gstin"]);
    assert.ok(errors["ShipDtls.LglNm"]);
    assert.ok(errors["ShipDtls.Loc"]);
  });
});

describe("validateInvoice", () => {
  it("passes for valid invoices with or without shipping details", () => {
    assert.deepEqual(validateInvoice(makeValidInvoice(null)), {});
    assert.deepEqual(validateInvoice(makeValidInvoice(makeValidShipping())), {});
  });

  it("catches invalid shipping details, empty fields, and NaN numbers across the invoice", () => {
    const invoice = makeValidInvoice({
      ...makeValidShipping(),
      Stcd: "KL",
      Pin: 0,
    });
    invoice.DocDtls.No = "";
    invoice.DocDtls.Dt = "2024-08-15";
    invoice.BuyerDtls.Gstin = "123";
    invoice.ValDtls.TotInvVal = Number.NaN;
    invoice.ItemList[0].HsnCd = "ABCD";
    invoice.ItemList[0].Qty = Number.NaN;

    const errors = validateInvoice(invoice);
    assert.ok(errors["ShipDtls.Stcd"]);
    assert.ok(errors["ShipDtls.Pin"]);
    assert.ok(errors["DocDtls.No"]);
    assert.ok(errors["DocDtls.Dt"]);
    assert.ok(errors["BuyerDtls.Gstin"]);
    assert.ok(errors["ValDtls.TotInvVal"]);
    assert.ok(errors["ItemList.0.HsnCd"]);
    assert.ok(errors["ItemList.0.Qty"]);
  });
});
