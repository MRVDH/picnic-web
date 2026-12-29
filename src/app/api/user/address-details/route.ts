import type { NextRequest } from "next/server";

import { type PicnicClientInstance } from "@/lib/core/picnic-client";
import { handlePicnicRoute, readJsonBody } from "@/lib/core/picnic-route";
import type { AddressDetailsData } from "@/lib/core/user-types";
import {
  mapAddressDetails,
  parseAddressDetails,
  toSpecificationInput,
} from "@/lib/user/address-details";

const ROUTE = "/api/user/address-details";

/** GET: the details of the user's address, and which of them Picnic asks for. */
export function GET(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to load the address details." };
  return handlePicnicRoute(request, options, async (client): Promise<AddressDetailsData> => {
    const [{ current }, fields] = await Promise.all([
      loadSpecification(client),
      client.user.getAddressSpecificationFields(),
    ]);
    return { details: mapAddressDetails(current), fields };
  });
}

/** PUT: saves the details of the user's address. */
export function PUT(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to save the address details." };
  return handlePicnicRoute(request, options, async (client) => {
    const details = parseAddressDetails(await readJsonBody(request));
    const { addressId, current } = await loadSpecification(client);
    await client.user.setAddressSpecification(toSpecificationInput(addressId, details, current));
  });
}

async function loadSpecification(client: PicnicClientInstance) {
  const addressId = (await client.user.getUser()).address.id;
  if (!addressId) throw new Error("The user has no address");
  const specifications = await client.user.getAddressSpecifications(addressId);
  return { addressId, current: specifications.find((s) => s.address_id === addressId) };
}
