import type { NextRequest } from "next/server";

import { handlePicnicRoute, readJsonBody, requireText } from "@/lib/core/picnic-route";
import type { AvatarData } from "@/lib/core/user-types";

const ROUTE = "/api/user/avatar";

/** GET: the user's avatar and Picnic's characters to choose from. */
export function GET(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to load the avatars." };
  return handlePicnicRoute(request, options, async (client): Promise<AvatarData> => {
    const [current, avatars] = await Promise.all([
      client.user.getAvatar(),
      client.user.getAvatarOptions(),
    ]);
    return {
      currentUrl: current.image_url,
      isDefault: current.type === "DEFAULT",
      options: avatars.map((avatar) => ({
        id: avatar.image_id,
        name: avatar.name,
        url: avatar.image_url,
      })),
    };
  });
}

/** PUT: chooses one of Picnic's characters. */
export function PUT(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to change the avatar." };
  return handlePicnicRoute(request, options, async (client) =>
    client.user.setAvatar(requireText(await readJsonBody(request), "imageId"))
  );
}

/** DELETE: brings back the default avatar. */
export function DELETE(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to remove the avatar." };
  return handlePicnicRoute(request, options, (client) => client.user.deleteAvatar());
}
