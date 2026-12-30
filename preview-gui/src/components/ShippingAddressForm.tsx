import { ShippingFormProps } from "../types/type";

const ShippingAddressForm = ({ billData, handleChange, errors = {} }: ShippingFormProps) => {
  const inputClass = (field: string, base: string) =>
    `${base}${errors[field] ? " is-invalid border-danger" : ""}`;

  return (
    <div className="shipping gx-0 row m-auto">
      <div className="gx-0 col-7">
        <div className="col d-flex align-items-start mb-2">
          <label className="col-2 pt-1" htmlFor="ship-name">
            Name
          </label>
          <div className="col-10">
            <input
              id="ship-name"
              className={inputClass("ShipDtls.LglNm", "w-100")}
              required
              minLength={3}
              maxLength={100}
              onChange={handleChange}
              name="ShipDtls.LglNm"
              value={billData.ShipDtls?.LglNm ?? ""}
            />
            {errors["ShipDtls.LglNm"] ? (
              <div className="invalid-feedback d-block">{errors["ShipDtls.LglNm"]}</div>
            ) : null}
          </div>
        </div>
        <div className="col d-flex align-items-start mb-2">
          <label className="col-2 pt-1" htmlFor="ship-address">
            Address
          </label>
          <div className="col-10">
            <input
              id="ship-address"
              className={inputClass("ShipDtls.Addr1", "w-100")}
              required
              maxLength={100}
              onChange={handleChange}
              name="ShipDtls.Addr1"
              value={billData.ShipDtls?.Addr1 ?? ""}
            />
            {errors["ShipDtls.Addr1"] ? (
              <div className="invalid-feedback d-block">{errors["ShipDtls.Addr1"]}</div>
            ) : null}
          </div>
        </div>
        <div className="col d-flex align-items-start">
          <label className="col-2 pt-1" htmlFor="ship-location">
            Location
          </label>
          <div className="col-10">
            <input
              id="ship-location"
              className={inputClass("ShipDtls.Loc", "w-100")}
              required
              minLength={3}
              maxLength={100}
              onChange={handleChange}
              name="ShipDtls.Loc"
              value={billData.ShipDtls?.Loc ?? ""}
            />
            {errors["ShipDtls.Loc"] ? (
              <div className="invalid-feedback d-block">{errors["ShipDtls.Loc"]}</div>
            ) : null}
          </div>
        </div>
      </div>
      <div className="col-5">
        <div className="row gx-0 mb-2 align-items-start">
          <label
            className="col-5 px-4 pt-1 d-flex justify-content-end"
            htmlFor="ship-gstin"
          >
            GSTIN
          </label>
          <div className="col-7">
            <input
              id="ship-gstin"
              className={inputClass("ShipDtls.Gstin", "w-100 px-2")}
              maxLength={15}
              onChange={handleChange}
              name="ShipDtls.Gstin"
              value={billData.ShipDtls?.Gstin ?? ""}
            />
            {errors["ShipDtls.Gstin"] ? (
              <div className="invalid-feedback d-block">{errors["ShipDtls.Gstin"]}</div>
            ) : null}
          </div>
        </div>
        <div className="row gx-0 mb-2 align-items-start">
          <label
            className="col-5 px-4 pt-1 d-flex justify-content-end"
            htmlFor="ship-state"
          >
            State Code
          </label>
          <div className="col-7">
            <input
              id="ship-state"
              className={inputClass("ShipDtls.Stcd", "w-100 px-2")}
              type="text"
              inputMode="numeric"
              required
              maxLength={2}
              pattern="(?!0+$)[0-9]{1,2}"
              onChange={handleChange}
              name="ShipDtls.Stcd"
              value={billData.ShipDtls?.Stcd ?? ""}
            />
            {errors["ShipDtls.Stcd"] ? (
              <div className="invalid-feedback d-block">{errors["ShipDtls.Stcd"]}</div>
            ) : null}
          </div>
        </div>
        <div className="row gx-0 align-items-start">
          <label
            className="col-5 px-4 pt-1 d-flex justify-content-end"
            htmlFor="ship-pin"
          >
            Pin Code
          </label>
          <div className="col-7">
            <input
              id="ship-pin"
              className={inputClass("ShipDtls.Pin", "w-100 px-2")}
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              pattern="[1-9][0-9]{5}"
              onChange={handleChange}
              name="ShipDtls.Pin"
              value={billData.ShipDtls?.Pin ? billData.ShipDtls.Pin : ""}
            />
            {errors["ShipDtls.Pin"] ? (
              <div className="invalid-feedback d-block">{errors["ShipDtls.Pin"]}</div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingAddressForm;
