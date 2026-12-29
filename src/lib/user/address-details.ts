// Maps the address details ("Adresgegevens") between picnic-api and the web's form.
import type PicnicClient from "picnic-api";

import { BadRequestError } from "@/lib/core/picnic-route";
import { ACCESS_CODE_TYPES, type AddressDetails } from "@/lib/core/user-types";

type RawSpecification = PicnicClient.Types.user.RawAddressSpecification;
type SpecificationInput = PicnicClient.Types.user.AddressSpecificationInput;

export function mapAddressDetails(raw: RawSpecification | undefined): AddressDetails {
  const details = raw?.address_specification;
  return {
    buildingType: details?.building_type === "APARTMENT" ? "APARTMENT" : "HOUSE",
    buildingName: details?.building_identifier ?? "",
    floor: details?.floor ?? null,
    apartmentNumber: details?.apartment_number ?? "",
    elevator: details?.elevator ?? null,
    intercom: details?.intercom ?? "",
    accessCodes: Object.fromEntries(
      (details?.access_codes ?? []).map(({ type, code }) => [type, code])
    ),
    instruction: details?.front_door_guidance ?? "",
  };
}

/** Builds what to save. What the form doesn't show stays as it was in `current`. */
export function toSpecificationInput(
  addressId: string,
  details: AddressDetails,
  current: RawSpecification | undefined
): SpecificationInput {
  const isApartment = details.buildingType === "APARTMENT";
  const codeTypes = isApartment ? ACCESS_CODE_TYPES.APARTMENT : ACCESS_CODE_TYPES.HOUSE;
  return {
    address_id: addressId,
    delivery_instruction: current?.delivery_instruction ?? null,
    address_specification: {
      ...current?.address_specification,
      building_type: details.buildingType,
      building_identifier: isApartment ? textOrNull(details.buildingName) : null,
      floor: isApartment ? details.floor : null,
      apartment_number: isApartment ? textOrNull(details.apartmentNumber) : null,
      elevator: isApartment ? details.elevator : false,
      intercom: textOrNull(details.intercom),
      access_codes: codeTypes.flatMap((type) => {
        const code = textOrNull(details.accessCodes[type]);
        return code ? [{ type, code }] : [];
      }),
      front_door_guidance: textOrNull(details.instruction),
    },
  };
}

export function parseAddressDetails(body: Record<string, unknown>): AddressDetails {
  const { buildingType, floor, elevator, accessCodes } = body;
  if (buildingType !== "HOUSE" && buildingType !== "APARTMENT") {
    throw new BadRequestError("buildingType must be HOUSE or APARTMENT");
  }
  const text = (key: string) => (typeof body[key] === "string" ? (body[key] as string) : "");
  return {
    buildingType,
    buildingName: text("buildingName"),
    floor: Number.isInteger(floor) ? (floor as number) : null,
    apartmentNumber: text("apartmentNumber"),
    elevator: typeof elevator === "boolean" ? elevator : null,
    intercom: text("intercom"),
    accessCodes:
      typeof accessCodes === "object" && accessCodes !== null
        ? (accessCodes as AddressDetails["accessCodes"])
        : {},
    instruction: text("instruction"),
  };
}

function textOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
