import { describe, expect, it } from "vitest";

import {
  mapAddressDetails,
  parseAddressDetails,
  toSpecificationInput,
} from "@/lib/user/address-details";

const current = {
  user_id: "user-1",
  address_id: "address-1",
  delivery_instruction: "Bel aan",
  updated_at: 1,
  address_specification: {
    building_type: "APARTMENT",
    floor: 2,
    elevator: true,
    additional_details: "Blauwe deur",
    front_door_guidance: "Achterom",
    access_codes: [{ type: "GATE", code: "1234#" }],
  },
};

describe("address details", () => {
  it("keeps what the form doesn't show when saving", () => {
    const details = { ...mapAddressDetails(current), floor: 3 };

    expect(toSpecificationInput("address-1", details, current)).toEqual({
      address_id: "address-1",
      delivery_instruction: "Bel aan",
      address_specification: {
        ...current.address_specification,
        floor: 3,
        building_identifier: null,
        apartment_number: null,
        intercom: null,
      },
    });
  });

  it("drops the apartment's details for a house", () => {
    const details = parseAddressDetails({
      buildingType: "HOUSE",
      floor: 3,
      apartmentNumber: "12",
      accessCodes: { GATE: "1234#", HOUSE: "99" },
    });

    expect(toSpecificationInput("address-1", details, undefined).address_specification).toEqual(
      expect.objectContaining({
        floor: null,
        apartment_number: null,
        access_codes: [{ type: "HOUSE", code: "99" }],
      })
    );
  });

  it("rejects an unknown building type", () => {
    expect(() => parseAddressDetails({ buildingType: "BOAT" })).toThrow("buildingType");
  });
});
